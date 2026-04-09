import React, { useState, useEffect } from 'react';
import { Table, Pagination } from 'rsuite';
import { useGetrolelistQuery } from '../../../services/roles/roleservice';
import { Trans } from "react-i18next";
import Search from '../../../utilities/Search';
import { NavLink, useParams } from "react-router-dom";
const RoleDetails = React.lazy(() => import('../../../components/settings/roles/RoleDetails'));
const CreateRole = React.lazy(() => import("../../../components/settings/roles/CreateRole"))
import UserDate from '../../../utilities/UserDate';
import { useUserDetails } from '../../../app/customHooks/UseUserDetails';


function RoleTable() {
    const { userDetails } = useUserDetails()
    const [rolelist, setRolelist] = useState([])
    const [sortColumn, setSortColumn] = useState("createdAt");
    const [sortType, setSortType] = useState("desc");
    const [totalRoles, setTotalRoles] = useState(0)
    const [roleID, setRoleID] = useState('')
    const [searchdata, setsearchdata] = useState("");
    const { Column, HeaderCell, Cell } = Table;
    const [limit, setLimit] = React.useState(10);
    const [page, setPage] = React.useState(1);
    const [createRoleFlag, setCreateRoleFlag] = useState(false)
    const [editRole, setEditRole] = useState(false)
    const [skip, setskip] = useState(limit * (page - 1));
    const [reqData, setReqData] = useState({})
    const {companyID}=useParams()

    const { data: roleData, error, isLoading } = useGetrolelistQuery(reqData, { skip: Object.keys(reqData).length === 0 });;

    useEffect(() => {
        console.log(userDetails)
        if (userDetails?.companyID) {
            setReqData({
                companyID: companyID?? userDetails.companyID,
                skip: skip,
                limit: limit,
                sortcol: sortColumn,
                sorttype: sortType,
                search: searchdata,
                // page:page
            });
        }
    }, [userDetails, sortType, sortColumn, page, skip, limit, searchdata]);

    useEffect(() => {
        if (roleData?.status) {
            setRolelist(roleData.result)
            setTotalRoles(roleData.totalRoles)
        }
    }, [roleData, error])
    // rolePageFlag

    const handleditrole = (roleID) => {

        setEditRole(true)
        setRoleID(roleID)
    }

    const closecreateRole = () => {
        setCreateRoleFlag(false)
    }
    const closeeditRole = () => {
        setEditRole(false)
    }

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
    const handleSortColumn = (sortColumn, sortType) => {

        setSortColumn(sortColumn);
        setSortType(sortType);
        setPage(1);
    }

    return (<>

        <div className={createRoleFlag || editRole ? "d-none" : ""}>
            <div className='row mt-5 mx-3'>
                <div className='col-6'><h5 className='mx-3'><Trans i18nKey="role" defaults="Role" /></h5></div>
                <div className='col-6'><button className='btn btn-primary btn-sm float-end me-4' onClick={() => setCreateRoleFlag(true)}><Trans i18nKey="addRole" defaults="Add Role" /> </button></div>
            </div>
            <div className='mx-3 mt-5 px-3'>
                <div className='row'>
                    <div className='col-6'></div>
                    <div className='col-6'><Search searchdata={search} clearsearch={clear} /></div>
                </div>
            </div>

            <Table
                height={400}
                data={rolelist}
                onRowClick={rowData => {
                    console.log(rowData);
                }}
                className='mx-5'
                sortColumn={sortColumn}
                sortType={sortType}
                onSortColumn={handleSortColumn}
            >

                <Column flexGrow={1} sortable>
                    <HeaderCell> <Trans i18nKey="role" defaults="Role" /></HeaderCell>
                    <Cell dataKey="role" >
                        {(rowData) => (
                            <NavLink
                                onClick={() => handleditrole(`${rowData._id}`)}
                                // className="text-decoration  "
                                title={rowData.role ? rowData.role : "NA"}
                            >
                                {rowData.role ? rowData.role : "NA"}
                            </NavLink>
                        )}
                    </Cell>
                </Column>


                <Column flexGrow={1} sortable>
                    <HeaderCell>         <Trans i18nKey="createdDate" defaults="createdDate" /></HeaderCell>

                    <Cell dataKey="createdAt">
                        {(rowData) => <><UserDate date={rowData?.createdAt} /></>}


                    </Cell>
                </Column>


                <Column flexGrow={1} sortable>
                    <HeaderCell>      <Trans i18nKey="updatedDate" defaults="Updated Date" /></HeaderCell>
                    <Cell dataKey='updatedAt'>
                        {(rowData) => <><UserDate date={rowData?.updatedAt} /></>}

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
                    total={totalRoles}
                    limitOptions={[10, 30, 50]}
                    limit={limit}
                    activePage={page}
                    onChangePage={setPagelimit}
                    onChangeLimit={handleChangeLimit}
                />
            </div>
        </div >
        {
            editRole && <React.Suspense fallback={'loading'}><RoleDetails rolePageFlag={editRole} roleID={roleID} closeeditRole={closeeditRole} /></React.Suspense>
        }
        {
            createRoleFlag && <React.Suspense fallback={'loading'}><CreateRole rolePageFlag={createRoleFlag} roleID={roleID} closecreateRole={closecreateRole} /></React.Suspense>
        }
    </>
    );
}

export default RoleTable;

