import { useEffect, useState } from 'react';
import { useGetPageUserDetailsQuery } from '../../services/users/userservice';

export function usePageUserDetails(userID) {

    const [skip, setSkip] = useState(true)
    const [isLoading, setIsLoading] = useState(true)
    const [pageUserDetails, setPageUserDetails] = useState({})

    const { data, isLoading: apiloading } = useGetPageUserDetailsQuery(userID,{ skip: skip })

    useEffect(() => {
        if (userID) {
            setSkip(false)
        }
    }, [userID])

    useEffect(() => {
        if (data?.status) {
            setPageUserDetails(data?.result)
            setIsLoading(false)
        }
    }, [data, apiloading])

    return {
        pageUserDetails, isLoading
    }
}

