import  { useState, useEffect } from "react";
import { useTimeZonelist } from "../app/customHooks/useTimeZonelist";
import { SelectPicker } from "rsuite";
import PropTypes from "prop-types";

function TimeZonedropdown({ defaultValue, onChange }) {
  const [timezonelist, settimezonelist] = useState([]);
  const { data, error, isLoading, isFetching } = useTimeZonelist();
  useEffect(() => {
    if (!isLoading) {
      settimezonelist(data);
    }
  }, [data, error, isLoading, isFetching]);

  let options =
    timezonelist.length > 0
      ? timezonelist.map((timezone) => {
          return {
            value: timezone.timezoneName,
            label:
              timezone.timezoneName +
              " " +
              "(" +
              timezone.timezoneAbbr +
              timezone.timezone +
              ")",
          };
        })
      : [];

  return (
    <>
      <SelectPicker
        data={options}
        onChange={onChange}
        defaultValue={defaultValue}
        cleanable={false}
        className="w-100 col-12 mb-3"
        block
      />
    </>
  );
}

export default TimeZonedropdown;

TimeZonedropdown.propTypes = {
  defaultValue: PropTypes.any,
  onChange: PropTypes.func,
};
