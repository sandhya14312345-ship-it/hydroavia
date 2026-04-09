import PropTypes from "prop-types";
import { useUserDetails } from "../app/customHooks/UseUserDetails";
import { DateTime } from "luxon";
import { ErrorBoundary } from "react-error-boundary";
import React from "react";

const UserDate = ({ date }) => {
  const { userDateFormat } = useUserDetails();
  return (
    <>
      <ErrorBoundary
        FallbackComponent={({ error, resetErrorBoundary }) => (
          <React.Suspense fallback={<div>{"Loading..."}</div>}>{"NA"}</React.Suspense>
        )}
        // onError={logError}
        onReset={() => {
          // reset the state of your app so the error doesn't happen again
        }}
      >
        {date && date != ""
          ? DateTime.fromISO(date)
              .setLocale(userDateFormat.value)
              .toFormat(userDateFormat.dateFormat)
          : "NA"}
      </ErrorBoundary>
    </>
  );
};

UserDate.propTypes = {
  date: PropTypes.string.isRequired,
};

export default UserDate;
