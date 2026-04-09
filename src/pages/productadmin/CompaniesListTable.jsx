
import React, { useEffect, useState } from 'react';
import { Table, Pagination, Avatar } from 'rsuite';
import { NavLink } from 'react-router-dom';
import { Trans } from 'react-i18next';

const { Column, HeaderCell, Cell } = Table;
function getCompanyDisplayName(name) {
    try {
        return name
            .split(" ")
            .map((x) => x.trim())
            .slice(0, 2)
            .map((x) => x[0]?.toUpperCase())
            .join("");
    } catch (e) {
        return "NA";
    }
}


import { useGetcomapnyslistQuery } from '../../services/company/company';
import UserDate from '../../utilities/UserDate';
import Search from '../../utilities/Search';

const CompaniesListTable = () => {

    const [limit, setLimit] = useState(10);
    const [page, setPage] = useState(1);
    const [data, setData] = useState([])
    const [sortColumn, setSortColumn] = useState("createdAt");
    const [sortType, setSortType] = useState("desc");
    const { data: companylist } = useGetcomapnyslistQuery()
    const defaultData = []


    const handleChangeLimit = dataKey => {
        setPage(1);
        setLimit(dataKey);
    };

    const handleSortColumn = (sortColumn, sortType) => {

        setSortColumn(sortColumn);
        setSortType(sortType);
        setPage(1);
    }

    useEffect(() => {
        if (companylist?.status) {
            let list = companylist?.data?.map(e => {
                return {
                    "companyProfile.companyName": e?.companyProfile?.companyName,
                    companyLogo: e?.companyProfile?.companyLogo,
                    "createdAt": e.createdAt,
                    "updatedAt": e?.updatedAt,
                    _id: e?._id
                }
            })
            setData(list)
        }
    }, [companylist])
    const search = (data) => {

    };
    const clear = () => {

    };
    return (
        <>

            <div className='row my-3'>
                <div className='col-4'> </div>
                <div className='col-8'><Search searchdata={search} clearsearch={clear} /></div>
            </div>


            <div className='mt-3'>
                <Table
                    height={550}
                    data={data}

                    sortColumn={sortColumn}
                    sortType={sortType}
                    onSortColumn={handleSortColumn}
                    rowHeight={50}
                >

                    <Column resizable>
                        <HeaderCell>

                        </HeaderCell>
                        <Cell>
                            {(rowData) => <>{rowData?.companyLogo ? <Avatar size="sm" src={`${rowData?.companyLogo}`} circle /> : <Avatar
                                style={{ background: rowData?.userColor }}
                                circle
                                size="sm"
                                key={rowData['companyProfile.companyName']}
                            >

                                {getCompanyDisplayName(rowData['companyProfile.companyName'])}
                            </Avatar>}</>}

                        </Cell>
                    </Column>


                    <Column flexGrow={1} sortable resizable>
                        <HeaderCell> Name</HeaderCell>
                        <Cell dataKey="companyProfile.companyName" >
                            {(rowData) => <NavLink to={`/company/${rowData?._id}/company`}>
                                <div className={`btn-nav`}  >
                                    {rowData['companyProfile.companyName']}
                                </div>
                            </NavLink>}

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
                        total={data.length}
                        limitOptions={[10, 30, 50]}
                        limit={limit}
                        activePage={page}
                        onChangePage={setPage}
                        onChangeLimit={handleChangeLimit}
                    />
                </div>
            </div>
        </>
    );
};

export default CompaniesListTable;