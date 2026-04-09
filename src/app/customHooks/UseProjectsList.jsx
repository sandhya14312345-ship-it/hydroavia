import  { useEffect, useState } from 'react';
import { useGetProjectListQuery } from '../../services/projects/projectService';

export function useProjectsList() {
    const [projectList, setProjectList] = useState([])
    const [projectNameObj, setprojectNameObj] = useState({})
    const { data } = useGetProjectListQuery()

    useEffect(() => {
        if (data?.status) {
            setProjectList(data?.result)
              let projectobj = data?.result?.reduce((acc, cur) => {
                acc[cur._id] = cur?.projectName;
                return acc;
            }, {});
            setprojectNameObj(projectobj)
        }
    }, [data])

    return { projectList ,projectNameObj}

}

