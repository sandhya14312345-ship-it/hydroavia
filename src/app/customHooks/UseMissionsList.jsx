
import { useEffect, useState } from 'react';
import { useGetMissionsListQuery } from '../../services/missions/missionService';

export function useMissionsList() {
    const [missionList, setMissionList] = useState([])
    const [missionsObj, setmissionsObj] = useState({})
    const { data } = useGetMissionsListQuery()

    useEffect(() => {
        if (data?.status) {
            setMissionList(data?.result)
            let missionobj = data?.result?.reduce((acc, cur) => {
                acc[cur._id] = cur?.name;
                return acc;
            }, {});
            setmissionsObj(missionobj)
            
        }
    }, [data])

    return { missionList, missionsObj }

}
