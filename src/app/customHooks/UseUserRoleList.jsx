import React, { useEffect, useState } from 'react';
import { useGetUserRoleListQuery } from '../../services/users/userservice';


export function useUserRoleList() {
    const { data } = useGetUserRoleListQuery()

    const [userList, setUserList] = useState([])
    const [roleList, setRoleList] = useState([])
    const [userListObj, setUserListObj] = useState({})

    useEffect(() => {
        if (data?.status) {
            setUserList(data?.userList)
            setRoleList(data?.rolesList)
            let userobj = data?.userList?.reduce((acc, cur) => {
                acc[cur._id] = { name: cur?.name, color: cur?.userColor ?? "#922B21",profileImage:cur?.profileImage };
                return acc;
            }, {});
            setUserListObj(userobj)
        }
    }, [data])

    return { userList, roleList, userListObj }
}

