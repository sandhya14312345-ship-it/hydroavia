import { motion } from 'motion/react';
import PropTypes from "prop-types";
import { useUserResetPasswordMutation, useUserDeactiveMutation } from '../../services/users/userservice';
import { useForm, Controller } from 'react-hook-form';
import { Loader, Toggle, Modal } from "rsuite"
import { useState, useEffect } from 'react';
import { Trans } from 'react-i18next';
import { ToasterNotifications } from '../../utilities/ToasterNotifications';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {  faArrowLeft } from '@fortawesome/free-solid-svg-icons';


function AccountStatusEdit({ setIsEditing, pageUserDetails }) {
    const [loader, setloader] = useState(false);
    const [openmodal, setopenmodal] = useState(false);
    const [userstatus, setuserstatus] = useState(false);
    const [userblock, setuserblock] = useState(false);
    const [ModalContent, setModalContent] = useState({
        content: "",
        activity: "",
    });
    const [userResetPassword] = useUserResetPasswordMutation();
    const [userDeactive] = useUserDeactiveMutation();
    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors },
        getValues
    } = useForm();

    useEffect(() => {
        setuserstatus(!pageUserDetails?.deactivated);
        setuserblock(pageUserDetails?.loginAttempts >= 5);
    }, [pageUserDetails]);


    const handleResetPassword = () => {

        setloader(true);
        userResetPassword({
            pageuserID: pageUserDetails._id,
            email: pageUserDetails.email,
            name: pageUserDetails.name,
        }).then(res => {

            if (res?.data?.status) {
                setloader(false);

                ToasterNotifications({
                    type: "success",
                    message: res?.data?.message ?? "password Reseted Successfully",
                    options: { position: "top-right", autoClose: 5000 },
                });
                // back(true);
            } else {
                setloader(false);

                ToasterNotifications({
                    type: "error",
                    message: res?.data?.message ?? "Try again later",
                    options: { position: "top-right", autoClose: 5000 },
                });
            }
        }).catch(err => ToasterNotifications({
            type: "error",
            message: err?.data?.message ?? "Try again later",
            options: { position: "top-right", autoClose: 5000 },
        })
        )
    }
    const statusChange = async (data) => {
        setModalContent({
            content: data ? "Activate User" : "Deactivate User",
            activity: "status",
            status: data,
        });
        setopenmodal(true);
    };

    const changeBlock = async (data) => {
        setModalContent({
            content: data ? "Block User" : "Un-Block User",
            activity: "block",
            status: data,
        });
        setopenmodal(true);
    };

    const closeModal = async (data) => {


        if (data?.changed) {
            if (data?.activity == "status") {
                const userdeactive = await userDeactive({
                    pageuserID: pageUserDetails?._id,
                    active: data.status,
                    activity: "status",
                    email: pageUserDetails?.email,
                    mobileno: pageUserDetails?.mobileno,
                });
                if (userdeactive?.data?.status) {
                    setopenmodal(false);
                    setloader(false);

                    ToasterNotifications({
                        type: "success",
                        message: userdeactive?.data?.message,
                        options: { position: "top-right", autoClose: 5000 },
                    });
                } else {
                    setloader(false);

                    ToasterNotifications({
                        type: "error",
                        message: userdeactive?.data?.message,
                        options: { position: "top-right", autoClose: 5000 },
                    });
                }
            } else {
                const userBlock = await userDeactive({
                    pageuserID: pageUserDetails?._id,
                    activity: "block",
                });

                if (userBlock?.data?.status) {
                    setloader(false);
                    setopenmodal(false);

                    ToasterNotifications({
                        type: "success",
                        message: userBlock?.data?.message,
                        options: { position: "top-right", autoClose: 5000 },
                    });

                } else {
                    setloader(false);

                    ToasterNotifications({
                        type: "error",
                        message: userBlock?.data?.message,
                        options: { position: "top-right", autoClose: 5000 },
                    });
                }
            }
        } else {
            setopenmodal(false);
        }
    };
    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className='row'>
                    <div className='col-6 '>
                        <div className="d-flex align-items-center gap-3 mb-5">
                            <span
                                className={`IconArea actionIcon actionIcon-sm  m-2`}
                                onClick={()=>setIsEditing(false)}
                            >

                                <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                            </span>
                            <div className="blue-accent"></div>
                            <h2 className="h3 fw-bold mb-0">Account Status</h2>

                        </div>
                    </div>
                </div>

                <div className=" border-0  rounded-4 overflow-hidden mb-4">

                    <div className="card-body p-4">

                        <div className="row g-4">
                            <div className="col-md-6">
                                <div className="form-check form-switch p-3 bg-light rounded-3 border border-slate-100">
                                    <Controller
                                        control={control}
                                        name=""
                                        refs={register("includeWeekends", {
                                            required: false,
                                        })}
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <Toggle

                                                className="ms-2"
                                                defaultChecked={
                                                    pageUserDetails?.loginAttempts <= 5
                                                }
                                                size="sm"
                                                onChange={statusChange}
                                                checked={userstatus}
                                            />
                                        )}
                                    />


                                    <label className="form-check-label fw-bold" htmlFor="deactivatedSwitch">
                                        Deactivate Account
                                    </label>
                                    <p className="text-muted small mb-0 mt-1">Temporarily disable your account access.</p>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-check form-switch p-3 bg-light rounded-3 border border-slate-100">
                                    <Controller
                                        control={control}
                                        name="includeWeekends"
                                        refs={register("includeWeekends", {
                                            required: false,
                                        })}
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <Toggle
                                                size="sm"
                                                className="ms-2"
                                                defaultChecked={
                                                    pageUserDetails?.loginAttempts <= 5
                                                }
                                                onChange={changeBlock}
                                                disabled={!userblock}
                                                checked={userblock}
                                            />
                                        )}
                                    />
                                    <label className="form-check-label fw-bold" htmlFor="blockedSwitch">
                                        Block User
                                    </label>
                                    <p className="text-muted small mb-0 mt-1">Restrict user from performing any actions.</p>
                                </div>
                            </div>
                        </div>

                    </div>


                    <div className="rounded-3 border border-slate-100 p-4  bg-light mx-2">
                        <div className="  d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                            <div>
                                <h6 className="fw-bold mb-1"> Password Reset</h6>
                            </div>
                            <button
                                className="btn btn-primary float-end btn-sm d-flex align-items-center shadow"
                                onClick={handleResetPassword}
                            >
                                <Loader
                                    size="xs"
                                    className={`me-1 ${loader ? "" : "d-none"}`}
                                />
                                <Trans i18nKey="resetPassword" defaults="Reset Password" />
                            </button>
                        </div>
                    </div>


                </div>
            </motion.div>

            <UserSettingsModal
                modalopen={openmodal}
                modalclose={closeModal}
                modalcontent={ModalContent}
            />

        </>
    );
}

export default AccountStatusEdit;

AccountStatusEdit.propTypes = {
    setIsEditing: PropTypes.func,
    pageUserDetails: PropTypes.object,
};




function UserSettingsModal({ modalopen, modalclose, modalcontent }) {
    const handleClose = () => {
        modalclose({
            close: false,
            status: false,
            activity: modalcontent.activity,
            changed: false,
        });
    };
    const saveChanges = () => {
        modalclose({
            close: false,
            status: modalcontent.status,
            activity: modalcontent.activity,
            changed: true,
        });
    };

    return (
        <>
            <Modal open={modalopen} onClose={handleClose}>
                <Modal.Header>
                    {modalcontent?.activity == "status" ? (
                        <Modal.Title>

                            <Trans i18nKey="userStatus" defaults="User Status" />
                        </Modal.Title>
                    ) : (
                        <Modal.Title>
                            <Trans i18nKey="userBlock" defaults="User Block" />
                        </Modal.Title>
                    )}
                </Modal.Header>
                <Modal.Body>
                    <p>

                        <Trans
                            i18nKey="areYouSureWantToContent"
                            defaults="Are You Sure Want To {{content}}!"
                            values={{ content: modalcontent.content }}
                        />
                    </p>
                </Modal.Body>
                <Modal.Footer>
                    <button
                        onClick={handleClose}
                        className="btn btn-secondary btn-sm shadow"
                    >
                        <Trans i18nKey="no" defaults="No" />
                    </button>
                    <button
                        onClick={saveChanges}
                        className="btn btn-primary btn-sm shadow ms-4"
                    >
                        <Trans i18nKey="yes" defaults="Yes" />
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
}

UserSettingsModal.propTypes = {
    modalopen: PropTypes.bool,
    modalclose: PropTypes.func,
    modalcontent: PropTypes.object,
};
