import React, { useEffect, useRef, useState } from 'react';
import { Table, Pagination, Avatar } from 'rsuite';
import Search from '../../../utilities/Search';
import { useGetuserlistQuery } from '../../../services/users/userservice';
import { useUserDetails } from '../../../app/customHooks/UseUserDetails';
import { Trans } from 'react-i18next';
import { NavLink, useParams } from "react-router-dom"
const CreateUser = React.lazy(() => import('../../../components/settings/users/CreateUser'));

//useGetuserlistQuery


function getUserDisplayName(name) {
    try {
        return name
            .split(" ")
            .map((x) => x.trim())
            .slice(0, 2)
            .map((x) => x[0]?.toUpperCase())
            .join("");
    } catch (e) {
        return "UK";
    }
}

function UsersTable() {

    const [userlist, setUserlist] = useState([]);
    const userDoc = useRef({})
    const { userDetails } = useUserDetails()
    const [searchdata, setsearchdata] = useState("");
    const { Column, HeaderCell, Cell } = Table;
    const [limit, setLimit] = React.useState(10);
    const [page, setPage] = React.useState(1);
    const [createUserFlag, setCreateUserFlag] = useState(false)
    const [skip, setskip] = useState(limit * (page - 1));
    const [reqData, setReqData] = useState({})
    const { data, error, isLoading, isFetching } = useGetuserlistQuery(reqData, { skip: Object.keys(reqData).length === 0 });
    const [sortColumn, setSortColumn] = useState("createdAt");
    const [sortType, setSortType] = useState("desc");
    const [totalUsers, setTotalUsers] = useState(0)
    const { companyID } = useParams()

    useEffect(() => {
        if (data?.status) {
            setUserlist(data.result)
            setTotalUsers(data?.totalUsers)

        }
    }, [data, error])

    useEffect(() => {
        if (userDetails) {
            userDoc.current.country = userDetails?.companyCountry;
            userDoc.current.coutryCode = userDetails?.companyCountryCode
            userDoc.current.timeZone = userDetails?.companydefaultTimeZoneFullName
            userDoc.current.companyDefaultLanguageCode = userDetails?.companyDefaultLanguageCode;
        }

    }, [userDetails])

    const handleModalClose = () => {
        setCreateUserFlag(false)
    }
    const handleSortColumn = (sortColumn, sortType) => {

        setSortColumn(sortColumn);
        setSortType(sortType);
        setPage(1);
    }

    useEffect(() => {
        console.log(userDetails)
        if (userDetails?.companyID) {
            setReqData({
                companyID: companyID ? companyID :userDetails.companyID,
                skip: skip,
                limit: limit,
                sortcol: sortColumn,
                sorttype: sortType,
                search: searchdata,
                // page:page
            });
        }
    }, [userDetails, sortType, sortColumn, page, skip, limit, searchdata]);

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
    console.log(Object.keys(reqData).length)
    return (
        <div>
            {/* {!createUserFlag && <> */}
            <div className='row mt-5 mx-3'>
                <div className='col-6'><h5 className='mx-3'>Users</h5></div>
                <div className='col-6'><button className='btn btn-primary btn-sm float-end me-4 mt' onClick={() => { setCreateUserFlag(true) }}>Add User</button></div>
            </div>

            <div className='row p-3'>
                <div className='col-6'></div>
                <div className='col-6'><Search searchdata={search} clearsearch={clear} /></div>
            </div>
            <div className='row px-3'>
                <div className='row-12'>
                    <Table
                        height={550}
                        data={userlist}

                        sortColumn={sortColumn}
                        sortType={sortType}
                        onSortColumn={handleSortColumn}
                        rowHeight={50}
                    >

                        <Column resizable>
                            <HeaderCell>

                            </HeaderCell>
                            <Cell>
                                {(rowData) => <>{rowData?.profileImage ? <Avatar size="sm" src={`/images/${rowData?.profileImage}`} circle /> : <Avatar
                                    style={{ background: rowData?.userColor }}
                                    circle
                                    size="sm"
                                    key={rowData.name}
                                >

                                    {getUserDisplayName(rowData.name)}
                                </Avatar>}</>}

                            </Cell>
                        </Column>


                        <Column flexGrow={1} sortable resizable>
                            <HeaderCell> Name</HeaderCell>
                            <Cell dataKey="name" >
                                {(rowData) => <NavLink to={`userprofile/${rowData?._id}/basic`}>
                                    <div className={`btn-nav`}  >
                                        {rowData?.name}
                                    </div>
                                </NavLink>}

                            </Cell>
                        </Column>

                        {/* <Column flexGrow={1} sortable>
                                <HeaderCell>Mobile</HeaderCell>
                                <Cell dataKey="mobileno" />
                            </Column> */}

                        <Column flexGrow={1} sortable resizable>
                            <HeaderCell>      <Trans i18nKey="mobile" defaults="Mobile" /></HeaderCell>
                            <Cell dataKey='mobileno'>
                                {(rowData) => <>{rowData?.mobileno ? <span>{rowData?.mobileno}</span> : <span>NA</span>}</>}

                            </Cell>
                        </Column>


                        <Column flexGrow={1} sortable resizable>
                            <HeaderCell>Email</HeaderCell>
                            <Cell dataKey="email" />
                        </Column>

                        <Column sortable resizable>
                            <HeaderCell>Role</HeaderCell>
                            <Cell dataKey="role" />
                        </Column>

                        <Column sortable resizable>
                            <HeaderCell>      <Trans i18nKey="mobile" defaults="Mobile" /></HeaderCell>
                            <Cell dataKey='status'>
                                {(rowData) => <>{rowData?.deactivated ? <span className='text-danger'>InActive</span> : <span className='text-success' >Active</span>}</>}

                            </Cell>
                        </Column>


                    </Table>
                </div>
            </div>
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
                    total={totalUsers}
                    limitOptions={[10, 30, 50]}
                    limit={limit}
                    activePage={page}
                    onChangePage={setPagelimit}
                    onChangeLimit={handleChangeLimit}
                />
            </div>


            {/* </>} */}
            {
                createUserFlag && <React.Suspense fallback={`loading...`}><CreateUser createUserFlag={createUserFlag} userDocument={userDoc.current} handleModalClose={handleModalClose} /></React.Suspense>
            }
        </div>
    );
}

export default UsersTable;