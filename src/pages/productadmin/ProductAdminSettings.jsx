import React, { useState } from 'react';
import { Trans } from 'react-i18next';
const FullPageLoader = React.lazy(() => import('../../FullPageLoader'));
const CreateCompany = React.lazy(() => import('../../components/productadmin/CreateCompany'));
const CompaniesListTable = React.lazy(() => import('./CompaniesListTable'));

function ProductAdminSettings() {
    const [createCompany, setCreateCompany] = useState(false)
    return (
        <>

            <div className=' card border-0 shadow-sm p-5'>

                {!createCompany && <div className='row my-3'>
                    <div className='col-4'><h2><Trans i18nKey="companies" defaults="Companies" /> </h2> </div>
                    <div className='col-8'><button className='btn btn-primary btn-sm shadow-sm float-end' onClick={() => setCreateCompany(true)}><Trans i18nKey="create" defaults="Create" /></button></div>
                </div>}


                {createCompany ?
                    <React.Suspense fallback={<FullPageLoader />}> <CreateCompany setCreateCompany={setCreateCompany}/></React.Suspense> :
                    <React.Suspense fallback={<FullPageLoader />}>  <CompaniesListTable /></React.Suspense>}
            </div>


        </>
    );
}

export default ProductAdminSettings;