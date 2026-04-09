
import React, { useState, useEffect } from 'react';
import {
    Timer,

} from 'lucide-react';

import { Table, Pagination, Checkbox } from 'rsuite';

import { useUserRoleList } from '../../app/customHooks/UseUserRoleList';
import { Trans } from 'react-i18next';
import { useMissionsList } from '../../app/customHooks/UseMissionsList';
import { useGetTasklistQuery } from '../../services/tasks/taskService';
import Search from '../../utilities/Search';
const { Column, HeaderCell, Cell } = Table;
import PropTypes from "prop-types";


function getDuration(startDate, endDate) {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    if (isNaN(start) || isNaN(end) || end < start) {
        return "0h";
    }

    const diffMs = end - start;

    const MS_IN_HOUR = 1000 * 60 * 60;
    const MS_IN_DAY = MS_IN_HOUR * 24;

    const days = Math.floor(diffMs / MS_IN_DAY);
    const hours = Math.floor((diffMs % MS_IN_DAY) / MS_IN_HOUR);

    let result = [];
    if (days > 0) result.push(`${days}d`);
    if (hours > 0) result.push(`${hours}h`);

    return result.join(" ") || "0h";
}



function TaskListTable({ activeTab, setSelectedTaskIDs }) {

    const [sortColumn, setSortColumn] = useState("createdAt");
    const [sortType, setSortType] = useState("desc");
    const [totalTasks, setTotalTasks] = useState(0)
    const { missionsObj } = useMissionsList()
    const { userListObj } = useUserRoleList()

    const [tasks, setTasks] = useState([])
    const [searchdata, setsearchdata] = useState("");
    const [limit, setLimit] = React.useState(10);
    const [page, setPage] = React.useState(1);
    const [skip, setskip] = useState(limit * (page - 1));
    const [reqData, setReqData] = useState({})

    const { data } = useGetTasklistQuery(reqData, { skip: Object.keys(reqData).length == 0 })
    useEffect(() => {
        if (data?.status) {
            console.log(data)
            setTasks(data?.result)
            setTotalTasks(data?.totalTasks)
            // totalTasks

        }
    }, [data])

    console.log(data)
    const handleSortColumn = (sortColumn, sortType) => {

        setSortColumn(sortColumn);
        setSortType(sortType);
        setPage(1);
    }

    useEffect(() => {

        setReqData({
            skip: skip,
            limit: limit,
            sortcol: sortColumn,
            sorttype: sortType,
            search: searchdata,
            page: page,
            status: activeTab
        });


    }, [sortType, sortColumn, page, skip, limit, searchdata, activeTab]);

    const handleChangeLimit = (val) => {
        setskip(0);
        setLimit(val);
        setPage(1);
    };

    const setPagelimit = (i) => {
        setskip(limit * (i - 1));
        setPage(i);
    };
    const search = (data) => {
        setsearchdata(data);
    };
    const clear = () => {
        setPage(1);
        setsearchdata("");
    };


    const StatusBadge = ({ status }) => {
        const colorMap = {
            'New': 'bg-primary-subtle text-primary',
            'In Progress': 'bg-info-subtle text-info',
            'In Review': 'bg-warning-subtle text-warning',
            'Reviewed': 'bg-success-subtle text-success',
            'Done': 'bg-success text-white',
            'Closed': 'bg-secondary text-white',
            'Rejected': 'bg-danger-subtle text-danger'
        };
        return <span className={`badge rounded-pill fw-bold text-uppercase px-2 ${colorMap[status] || 'bg-light text-dark'}`} style={{ fontSize: '0.65rem' }}>{status}</span>;
    };


    const PriorityBadge = ({ priority }) => {
        const colorMap = {
            'critical': 'bg-danger',
            'high': 'bg-warning',
            'normal': 'bg-primary',
            'low': 'bg-secondary',
            'issue': 'bg-dark'
        };
        return <span className={`badge rounded-pill fw-black px-2 ${colorMap[priority] || 'bg-light'}`} style={{ fontSize: '0.65rem', textTransform: "capitalize", padding: "5px" }}>{priority}</span>;
    };

    console.log(data)
    return (
        <div className="card border-0 shadow-sm overflow-hidden rounded-4">
            <div className="table-responsive p-4">

                <div className='row my-3'>
                    <div className='col-4'></div>
                    <div className='col-8'><Search searchdata={search} clearsearch={clear} /></div>
                </div>

                <Table
                    height={550}
                    data={tasks}
                    className="table table-hover align-middle mb-0"
                    sortColumn={sortColumn}
                    sortType={sortType}
                    onSortColumn={handleSortColumn}
                    rowHeight={50}
                >
                    <Column >
                        <HeaderCell>   </HeaderCell>
                        <Cell dataKey='taskID'>
                            {(rowData) => <>{<Checkbox onChange={(value, checked) => {
                                if (checked) {
                                    setSelectedTaskIDs(prev => {
                                        const newSet = new Set(prev);
                                        newSet.add(rowData._id);
                                        return newSet;
                                    });
                                } else {
                                    setSelectedTaskIDs(prev => {
                                        const newSet = new Set(prev);
                                        newSet.delete(rowData._id);
                                        return newSet;
                                    });
                                }
                            }} />}</>}
                        </Cell>
                    </Column>
                    <Column flexGrow={1} sortable resizable>
                        <HeaderCell>      <Trans i18nKey="taskID" defaults="Task ID" /></HeaderCell>
                        <Cell dataKey='taskID'>
                            {(rowData) => <>{<span className="fw-black text-primary small tracking-tighter">{rowData.taskID}</span>}</>}

                        </Cell>
                    </Column>

                    <Column flexGrow={1} sortable resizable>
                        <HeaderCell>      <Trans i18nKey="taskName" defaults="Task Name" /></HeaderCell>
                        <Cell dataKey='taskName'>
                            {(task) => <>{<div className="d-flex flex-column">
                                <span className="fw-bold text-dark">{task.taskName}</span>
                                <span className="small text-muted text-truncate" style={{ maxWidth: '200px' }}>{task.location || 'N/A'}</span>
                            </div>}</>}

                        </Cell>
                    </Column>

                    <Column flexGrow={1} sortable resizable>
                        <HeaderCell>      <Trans i18nKey="status" defaults="Status" /></HeaderCell>
                        <Cell dataKey='status'>
                            {(task) => <>{<StatusBadge status={task.status} />}</>}

                        </Cell>
                    </Column>

                    <Column flexGrow={1} sortable resizable>
                        <HeaderCell>      <Trans i18nKey="priority" defaults="Priority" /></HeaderCell>
                        <Cell dataKey='priority'>
                            {(task) => <>{<PriorityBadge priority={task.priority} />}</>}

                        </Cell>
                    </Column>

                    <Column flexGrow={1} resizable>
                        <HeaderCell>      <Trans i18nKey="mission" defaults="Mission" /></HeaderCell>
                        <Cell dataKey='mission'>
                            {(task) => <>{<span className="small fw-bold text-muted">{missionsObj[task.mission]}   </span>}</>}

                        </Cell>
                    </Column>

                    <Column flexGrow={1} resizable >
                        <HeaderCell>      <Trans i18nKey="assignedTo" defaults="Assigned To" /></HeaderCell>
                        <Cell dataKey='assignedTo'>
                            {(task) => <>{<div className="avatar-stack">
                                {task?.assignedTo?.slice(0, 3).map(a => (
                                    <div className="avatar" style={{ backgroundColor: userListObj[a]?.color }} key={a}>{userListObj[a]?.name?.charAt(0)}</div>
                                ))}
                                {task?.assignedTo?.length > 3 && <div className="avatar">+{task?.assignedTo?.length - 3}</div>}
                            </div>}</>}

                        </Cell>
                    </Column>



                    <Column flexGrow={1} resizable>
                        <HeaderCell>      <Trans i18nKey="duration" defaults="Duration" /></HeaderCell>
                        <Cell dataKey='duration'>
                            {(task) => <>{<div className="d-flex align-items-center gap-1 text-muted small fw-bold">
                                <Timer size={14} />  {getDuration(task?.startDate, task?.endDate)}
                            </div>}</>}

                        </Cell>
                    </Column>



                </Table>


                <div style={{ padding: 20 }}>
                    <Pagination
                        prev
                        next
                        first
                        last
                        ellipsis
                        boundaryLinks
                        maxButtons={5}
                        size="xs"
                        layout={['total', '-', 'limit', '|', 'pager', 'skip']}
                        total={totalTasks}
                        limitOptions={[10, 30, 50]}
                        limit={limit}
                        activePage={page}
                        onChangePage={setPagelimit}
                        onChangeLimit={handleChangeLimit}
                    />
                </div>


            </div>
        </div>
    );
}

export default TaskListTable;

TaskListTable.PropTypes = {
    activeTab: PropTypes.string,
}