// import React, { useEffect, useRef, useState } from 'react';
// import PropTypes from "prop-types";


// function RoleDetails({ roleID, rolePageFlag }) {



//     const accessbilitiesRef = useRef(null);
//     const [accessbilities, setaccessbilities] = useState(null)
//     const [pageView, setPageView] = useState("ViewRole")
//     const [accessabilitySettings, setaccessabilitySettings] = useState(null);

//     const { data: roledetails, error, isLoading, } = useRoledetailsQuery(roleID, { skip: !roleID })
//     const { data: roleschema, error: scheamerror, isLoading: schemaLoading, } = useGetroleschemaQuery()
//     console.log(roledetails)

//     useEffect(() => {

//         if (roleschema?.status) {

//             accessbilitiesRef.current = roleschema?.data?.accessibilitySettings;
//             setaccessbilities(roleschema?.data?.accessibilitySettings)
//             console.log(roleschema?.data?.accessibilitySettings)
//         }

//     }, [roleschema, isLoading])


//     // useEffect(() => {
//     //     console.log(roledetails?.status, roleschema?.status)
//     //     if (roledetails?.status && roleschema?.status) {
//     //         // roledetails?.accessabilitySettings
//     //         // let accessabilitySettings = data?.accessabilitySettings;
//     //         // loop through the accessabilitySettings in the role details and set the value of the accessabilitySettings in the data to the value of the accessabilitySettings in the role details

//     //         accessbilitiesRef.current = JSON.parse(
//     //             JSON.stringify({
//     //                 ...roleschema?.accessabilitySettings,
//     //                 ...roledetails?.data?.accessibilitySettings,
//     //             })
//     //         );
//     //         setaccessabilitySettings(accessbilitiesRef.current);
//     //     }
//     // }, [roledetails, isLoading])
//     const getcheangedvalue = (val) => {

//     };
//     console.log(accessbilitiesRef)
//     return (
//         <>
//             {rolePageFlag && <>

//                 <div className='m-5'>
//                     <div className='row'>
//                         <div className='col-6'></div>
//                         <div className='col-6'><button className='btn btn-primary btn-sm  shadow float-end' onClick={() => { setPageView("") }}>Edit</button></div>
//                     </div>
//                     <div>Role Name</div>
//                     <div>{roledetails?.data?.role}</div>
//                     {console.log(accessbilities , accessabilitySettings ,accessbilities && Object.keys(accessbilities)?.length != 0 )}
//                     {accessbilities  && Object.keys(accessbilities)?.length != 0  && <>
//                         <RoleAccesBilities
//                             accessbilities={JSON.parse(
//                                 JSON.stringify(accessbilitiesRef.current)
//                             )}
//                             accessbilitiesRef={accessbilitiesRef}
//                             // type={pageView}
//                             type={"createrole"}
//                             changecheckbox={getcheangedvalue}
//                         /></>}

//                 </div>
//             </>
//             }

//         </>
//     );
// }

// export default RoleDetails;

// RoleDetails.PropTypes = {
//     roleID: PropTypes.string,
//     rolePageFlag: PropTypes.bool,
// }



import React, { useState, useRef, useEffect } from "react";
import Card from "react-bootstrap/Card";
import PropTypes from "prop-types";
import Form from "react-bootstrap/Form";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserShield, faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { Trans, useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
// import {
//     useGetroleschemaQuery,
//     useCreateroleMutation,
// } from "../../../services/company/getCompanyRoles";
import { Loader, Notification, useToaster } from "rsuite";
import { useGetcomapnyschemaQuery } from "../../../services/company/company.jsx";
import { useUserDetails } from "../../../app/customHooks/UseUserDetails";
import { ToasterNotifications } from "../../../utilities/ToasterNotifications";

import { useRoledetailsQuery, useGetroleschemaQuery, useCreateroleMutation } from '../../../services/roles/roleservice';
const RoleAccesBilities = React.lazy(() => import('./RoleAccesBilities'));


function CreateRole({ rolePageFlag, closecreateRole, roledetails, companyid }) {
    const [loader, setloader] = useState(false);
    const [createrole] = useCreateroleMutation();
    const toaster = useToaster();
    const { userDetails } = useUserDetails();
    const [useapiskip, usersetapiskip] = useState(true);
    const [loaddata, setloaddata] = useState(false);
    const { t } = useTranslation();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

 
    const {
        data: companydata,
        error: companyError,
        isLoading: companyLoad,
        isFetching: companyFetch,
    } = useGetcomapnyschemaQuery(userDetails?.companyID, {
        skip: useapiskip,
    });
    useEffect(() => {
        if (userDetails) {
            usersetapiskip(false);
        }
    }, [userDetails]);
    useEffect(() => {
        if (companydata?.status) {
            if (companydata?.data?.accessibilitySettings) {
                setloaddata(true);
            }
        }
    }, [companydata, companyError, companyLoad, companyFetch]);

    const { data, error, isLoading, isFetching } = useGetroleschemaQuery();
    const accessbilitiesRef = useRef(null);
    const [accessabilitySettings, setaccessabilitySettings] = useState(null);
    useEffect(() => {
        if (data) {
            accessbilitiesRef.current = JSON.parse(
                JSON.stringify({
                    ...data?.data?.accessibilitySettings,
                    ...roledetails?.accessibilitySettings,
                })
            );
            setaccessabilitySettings(accessbilitiesRef.current);
        }
    }, [data, error, isLoading, isFetching]);
    const getcheangedvalue = (val) => {
        setaccessabilitySettings(val.current);
    };
    const onClick = async (value) => {
        setloader(true);
        value["accessibilitySettings"] = accessabilitySettings;
        value["companyID"] = companyid ? companyid : userDetails?.companyID
        let rolecreate = await createrole(value);
        if (rolecreate?.data?.status) {
            // toaster.push(
            //   <Notification
            //     type={"success"}
            //     header={<Trans i18nKey="success" defaults="Success" />}
            //     closable
            //   >
            //     <p>
            //       <Trans i18nKey="newRoleCreated" defaults="New Role Created" />
            //     </p>
            //   </Notification>,
            //   { placement: "topEnd" }
            // );
            ToasterNotifications({
                type: "success",
                message: "New Role Created",
                options: { position: "top-right", autoClose: 5000 },
            });
            closecreateRole(true);
        } else {
            setloader(false);
            ToasterNotifications({
                type: "error",
                message: rolecreate?.data?.message || "Please try again later",
                options: { position: "top-right", autoClose: 5000 },
            });
            // toaster.push(
            //   <Notification
            //     type={"error"}
            //     header={<Trans i18nKey="error" defaults="Error" />}
            //     closable
            //   >
            //     <p>
            //       {t("roleCreateError", {
            //         defaultValue: rolecreate.data.message,
            //       })}
            //     </p>
            //   </Notification>,
            //   { placement: "topEnd" }
            // );
        }
    };
    return (
        <>
            <div className="border-0 " style={{ display: rolePageFlag ? "block" : "none" }}>
                <Card.Header className="border-0 bg-white">
                    <div className="row py-2 ">
                        <div className="col-6 d-flex align-items-center">
                            <span
                                className=" IconArea actionIcon actionIcon-sm"
                                onClick={closecreateRole}
                            >
                                <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                            </span>
                            <h5 className="p-0 m-0 d-inline-block">
                                <span>
                                    <FontAwesomeIcon icon={faUserShield} className="mx-2" />
                                    <Trans i18nKey="createRole" defaults="Create Role" />
                                </span>
                            </h5>
                        </div>

                        <div className="col-6">
                            <button
                                className="btn btn-primary float-end btn-sm d-flex align-items-center shadow"
                                onClick={handleSubmit(onClick)}
                                disabled={loader}
                            >
                                <Loader
                                    size="xs"
                                    className={`me-1 ${loader ? "" : "d-none"}`}
                                />
                                <Trans i18nKey="save" defaults="Save" />
                            </button>
                        </div>
                    </div>
                </Card.Header>
                <Card.Body>
                    <div className="col-12 mb-3 px-3">
                        <Form.Label>
                            <Trans i18nKey="roleName" defaults="Role Name" />
                            <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                            placeholder="Role Name"
                            className=""
                            type="text"
                            name="rolename"
                            {...register("rolename", {
                                required: true,
                                validate: {
                                    emptyValue: (v) => {
                                        return v.replace(/\s/g, "").length > 2;
                                    },
                                },
                            })}
                        />
                        {errors.rolename?.type === "required" && (
                            <span className="text-danger">Please Enter Name</span>
                        )}
                        {errors.rolename?.type === "emptyValue" && (
                            <span className="text-danger">
                                Name Should Contain Min 3 Characters
                            </span>
                        )}
                    </div>
                    {data && accessbilitiesRef.current && loaddata && (
                        <div className="mx-3">
                            <RoleAccesBilities
                                accessbilities={JSON.parse(
                                    JSON.stringify(accessbilitiesRef.current)
                                )}
                                accessbilitiesRef={accessbilitiesRef}
                                type={"createrole"}
                                changecheckbox={getcheangedvalue}
                                companyAcess={companydata?.result?.accessabilitySettings}
                            />
                        </div>
                    )}
                </Card.Body>
            </div>
        </>
    );
}

export default CreateRole;
CreateRole.propTypes = {
    rolePageFlag: PropTypes.bool,
    closecreateRole: PropTypes.func,
    roledetails: PropTypes.object,
    companyid: PropTypes.any,
};
