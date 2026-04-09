import React, { useEffect, useState } from 'react';
import { useGetTaskDetailsQuery } from '../../services/tasks/taskService';
import { useParams } from 'react-router-dom';

export function useTaskDetails() {
    const { taskID } = useParams()

    const { data } = useGetTaskDetailsQuery(taskID)
    const [taskDetails, setTaskDetails] = useState({})
    const [isLoading, setIsLoading] = useState(true)
    useEffect(() => {

        if (data?.status) {
            setIsLoading(false)
            setTaskDetails(data?.result)
        }

    }, [data])
    return { taskDetails }

}

