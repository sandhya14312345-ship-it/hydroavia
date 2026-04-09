import { useEffect, useState, useContext } from "react";

import { useGetTimezoneListQuery } from "../../services/users/userservice";

export const useTimeZonelist = () => {
    const [timezone, settimezone] = useState(null);

    const { data, error, isLoading, isFetching } = useGetTimezoneListQuery();

    useEffect(() => {
        if (!isLoading) {
            settimezone(data?.data);
        }
    }, [data, error, isLoading, isFetching]);
    return { data, error, isLoading, isFetching, timezone };
};
