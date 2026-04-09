import { useEffect, useState } from 'react';

import { useGetUserDetailsQuery } from '../../services/login/loginservice';

const DateTimeFormats = [
    {
        label: "DD/MM/YYYY",
        dateTimeFormat: "dd/MM/yyyy HH:mm",
        dateFormat: "dd/MM/yyyy",
        value: "en-in",
        format: "d/m/Y",
    },
    {
        label: "MM/DD/YYYY",
        dateTimeFormat: "MM/dd/yyyy HH:mm",
        dateFormat: "MM/dd/yyyy",
        value: "en-us",
        format: "m/d/Y",
    },
    {
        label: "YYYY-MM-DD",
        dateTimeFormat: "yyyy-MM-dd HH:mm",
        dateFormat: "yyyy-MM-dd",
        value: "en-ca",
        format: "Y-m-d",
    },
];


export function useUserDetails() {

    const [userDetails, setUserDetails] = useState(null);
    const [userID, setuserID] = useState(null);
    const [userDateFormat, setUserDateFormat] = useState(DateTimeFormats[0]);
    const [userTimeFormat, setUserTimeFormat] = useState("hh:mm a"); // HH:mm | hh:mm a
    const [userTimeZone, setUserTimeZone] = useState("Asia/Kolkata");
    const [userLanguage, setUserLanguage] = useState("en-us");

    const { data, error, isLoading } = useGetUserDetailsQuery();

    useEffect(() => {
        if (data?.status) {
            setUserDetails(data?.data)
            if (data?.data?.calendarSettings?.businessHours?.format == "12 hours") {
                DateTimeFormats.forEach((item) => {
                    item.dateTimeFormat = item.dateTimeFormat.replace("HH:mm", "hh:mm a");
                });
                setUserTimeFormat("hh:mm a")
            } else {
                setUserTimeFormat("HH:mm")
            }

            if (data?.data?.dateFormat) {
                setUserDateFormat(DateTimeFormats.find((item) => item.value === data?.data?.dateFormat))
            }
        }
    }, [error, data, isLoading])

    return { userDetails, userTimeFormat, userTimeZone, userDateFormat }
}

