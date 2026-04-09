

import React, { useState, useRef, useEffect } from "react";
import Card from "react-bootstrap/Card";
import PropTypes from "prop-types";
import Form from "react-bootstrap/Form";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserShield, faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { Trans, useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";

import { Loader, Notification, useToaster } from "rsuite";
import { useGetcomapnyschemaQuery } from "../../../services/company/company.jsx";
import { useUserDetails } from "../../../app/customHooks/UseUserDetails";
import { ToasterNotifications } from "../../../utilities/ToasterNotifications";

import { useRoledetailsQuery, useGetroleschemaQuery, useRoleupdateMutation } from '../../../services/roles/roleservice';
const RoleAccesBilities = React.lazy(() => import('./RoleAccesBilities'));

function CreateRole({ rolePageFlag, closecreateRole, companyid, roleID, closeeditRole }) {
    const [loader, setloader] = useState(false);
    const [viewType, setViewType] = useState("ViewRole")
    const toaster = useToaster();
    const { userDetails } = useUserDetails();
    const [useapiskip, usersetapiskip] = useState(true);
    const [loaddata, setloaddata] = useState(false);
    const { t } = useTranslation();
    const [updateRole] = useRoleupdateMutation();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

    const { data: roledetails, } = useRoledetailsQuery(roleID, { skip: !roleID })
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
                    ...roledetails?.data?.accessibilitySettings,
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
        value["accessibilitySettings"] = accessbilitiesRef?.current;
        value["roleID"] = roledetails?.data?._id;
        value["companyID"] = userDetails?.companyID
        let updaterole = await updateRole(value);
        if (updaterole?.data?.status) {

            ToasterNotifications({
                type: "success",
                message: "Role Details Updated Successfully",
                options: { position: "top-right", autoClose: 5000 },
            });
            setViewType("ViewRole");
            setloader(false);
        } else {
            setloader(false);

            ToasterNotifications({
                type: "error",
                message: updaterole?.data?.message || "try again later",
                options: { position: "top-right", autoClose: 5000 },
            });
        }
    };
    const edit = () => {
        setViewType("editrole");
    }
    return (
        <>
            <div className="border-0 " style={{ display: rolePageFlag ? "block" : "none" }}>
                <Card.Header className="border-0 bg-white">
                    <div className="row py-2 ">
                        <div className="col-6 d-flex align-items-center">
                            <span
                                className={`IconArea actionIcon actionIcon-sm ${viewType == "ViewRole" ? "" : "d-none"
                                    }`}
                                onClick={closeeditRole}
                            >
                                <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                            </span>
                            <span
                                className={`IconArea actionIcon actionIcon-sm ${viewType == "ViewRole" ? "d-none" : ""
                                    }`}
                                onClick={() => {
                                    setViewType("ViewRole");
                                }}
                            >
                                <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                            </span>
                            <h5 className="p-0 m-0 d-inline-block">
                                <span>
                                    <FontAwesomeIcon icon={faUserShield} className="mx-2" />
                                    <Trans i18nKey="roleInformation" defaults="Role Information" />
                                </span>
                            </h5>
                        </div>

                        <div className="col-6">
                            {viewType == "ViewRole" ? (
                                <span>

                                    <button
                                        className="btn btn-primary float-end btn-sm shadow"
                                        onClick={edit}
                                    >
                                        <Trans i18nKey="edit" defaults="edit" />
                                    </button>

                                </span>
                            ) : (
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
                            )}
                        </div>
                    </div>
                </Card.Header>
                <Card.Body>
                    {viewType == "ViewRole" ? (
                        <>
                            <div className="container-fluid">
                                <h6 className="text-secondary">     <Trans i18nKey="roleName" defaults="Role Name" /> </h6>
                                <h5>{roledetails?.data?.role} </h5>
                            </div>
                        </>
                    ) : (
                        <div className="col-12 mb-3 px-3">
                            <Form.Label>
                                <Trans i18nKey="roleName" defaults="Role Name" />
                                <span className="text-danger">*</span>
                            </Form.Label>
                            {console.log(roledetails)}
                            <Form.Control
                                placeholder="Role Name"
                                className=""
                                type="text"
                                name="rolename"
                                defaultValue={roledetails?.data?.role}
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
                                <span className="text-danger">    <Trans i18nKey="pleaseEnterRoleName" defaults="Please Enter Role Name" />
                                </span>
                            )}
                            {errors.rolename?.type === "emptyValue" && (
                                <span className="text-danger">

                                    <Trans i18nKey="roleNameShouldContainMinCharacters " defaults="Role Name Should Contain Min 3 Characters " />
                                </span>
                            )}
                        </div>
                    )}
                    {data && accessbilitiesRef.current && loaddata && (
                        <div className="mx-3">
                            <RoleAccesBilities
                                accessbilities={JSON.parse(
                                    JSON.stringify(accessbilitiesRef.current)
                                )}
                                accessbilitiesRef={accessbilitiesRef}
                                type={viewType}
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
    closeeditRole: PropTypes.func,
};
