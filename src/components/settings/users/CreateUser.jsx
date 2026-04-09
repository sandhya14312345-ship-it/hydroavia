
import {
    Modal, Form, SelectPicker, Uploader
} from 'rsuite';
import PropTypes from "prop-types";
import React, { useState, useEffect, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Trans } from "react-i18next";
import { useGetrolelistQuery } from '../../../services/roles/roleservice';

import "./createuser.css"
import PhoneInput from '../../../utilities/PhoneInput';
import en from "react-phone-number-input/locale/en.json";
import {
    isValidPhoneNumber,
    parsePhoneNumber,
    getCountryCallingCode,
} from "react-phone-number-input";
import LocationAutocomplete from '../../../utilities/LocationInput';
import { useCreateuserMutation } from '../../../services/users/userservice';
import TimeZonedropdown from '../../../utilities/TimeZonedropdown';
import { ToasterNotifications } from '../../../utilities/ToasterNotifications';

function CreateUser({ createUserFlag, userDocument, handleModalClose }) {
    const [selectcolor, setselectcolor] = useState("#922B21");
    const [rolesList, setrolesList] = useState([]);
    const [userName, setUserName] = useState('')
    const { data: roleData, error, isLoading } = useGetrolelistQuery();
    const [userImage, setUserImage] = useState('')
    const [createuser] = useCreateuserMutation()
    const {
        register,
        control,
        handleSubmit,
        trigger,
        watch,
        setValue,
        formState: { errors },
        getValues
    } = useForm();
    const defaultFiles = []
    const users_colors = [
        { label: "Red", value: "#922B21" },
        { label: "Dark Orchid", value: "#6C3483" },
        { label: "Blue", value: "#1F618D" },
        { label: "Pale Green", value: "#117A65" },
        { label: "Light Goldenrod", value: "#B7950B" },
        { label: "Coral", value: "#A04000" },
        { label: "Light Dark", value: "#283747" },
    ];

    useEffect(() => {
        if (roleData?.status) {
            setrolesList(roleData.result?.map(e => { return { label: e.role, value: e._id } }))
            setValue('userColor', "#922B21")
        }
    }, [roleData, error])
    const changeusrname = useCallback((e) => {
        let username = e.trim();
        if (
            username.split(" ")[0] &&
            username.split(" ")[1] &&
            username.split(" ")[0][0]
        ) {
            setUserName(
                username.split(" ")[0][0].toUpperCase() +
                username.split(" ")[1][0].toUpperCase()
            );
        } else if (
            username.split(" ")[0] &&
            username.split(" ")[0][0]
        ) {
            setUserName(username.split(" ")[0][0].toUpperCase());
        } else {
            setUserName("");
        }
    }, []);
    const handleimagechange = useCallback(async (imgfile) => {
        setValue("userimage", imgfile[imgfile.length - 1]);

        const file = imgfile[imgfile.length - 1]?.blobFile;
        setUserImage("data:image/jpeg;base64," + (await getBase64File(file)));

    }, []);
    const handleFormSubmit = (formData) => {
        console.log('FINAL DATA:', formData);
        formData['role'] = rolesList?.find(e => e?.value == formData['Role'])?.label;
        if (formData['mobileno']) {

            let mobilenumber = parsePhoneNumber(String(insetuserdetails.Mobile));

            formData["country"] = mobilenumber?.country;
            formData["countryCode"] = en[mobilenumber?.country];
            formData["internationalPhoneCode"] = mobilenumber?.nationalNumber;
            formData["phone"] = mobilenumber?.nationalNumber

        } else {
            formData['mobileno'] = "";
            formData["country"] = userDocument?.country;
            formData["countryCode"] = userDocument?.coutryCode;
            formData["internationalPhoneCode"] = getCountryCallingCode(userDocument?.coutryCode);;
            formData["phone"] = ""
        }
        if (formData?.userimage) {
            formData["imgname"] = formData.userimage.name
                ? formData.userimage.name
                : formData.userimage;

            formData["image64base"] = userImage;
        } else {
            formData["imgname"] = "";
            formData["image64base"] = "";
        }
        formData["languageCode"] = userDocument?.companyDefaultLanguageCode
        formData["rolename"] = rolesList?.find(e => e.value == formData?.roleID).label
        createuser(formData).then(res => {
            if (res?.data?.status) {
                ToasterNotifications({
                    type: "success",
                    message: "User Created Successfully",
                    options: { position: "top-right", autoClose: 5000 },
                });
            } else {
                ToasterNotifications({
                    type: "error",
                    message: "User Already Exit!",
                    options: { position: "top-right", autoClose: 5000 },
                });
            }
        })
        handleModalClose()
    };

    function getBase64File(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(";base64,").pop());
            reader.onerror = (error) => reject(error);
        });
    }

    const IMAGE_BASE = "/images";

    useEffect(() => {
        setValue('timezone', userDocument?.timeZone)

    }, [])

    console.log(errors)

    return (
        <>
            <Modal open={createUserFlag} backdrop="static" onClose={handleModalClose}>
                <Modal.Header>
                    <Modal.Title>Add User</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form fluid onSubmit={handleSubmit(handleFormSubmit)} >
                        <div className='row mx-0'>

                            <div className="col-sm-4 col-lg-3 col-md-4  ">

                                <div>
                                    <img

                                        className="profileimg"

                                        src={userImage ? userImage : `${IMAGE_BASE}/userimage.jpg`}
                                        onError={({ currentTarget }) => {
                                            currentTarget.onerror = null;
                                            currentTarget.src = `${IMAGE_BASE}/userimage.jpg`
                                        }
                                        }

                                    />
                                </div>

                            </div>
                            <div className="col-lg-9 col-md-8 col-sm-8">
                                <Controller
                                    control={control}
                                    name="userimage"
                                    refs={register("userimage", {
                                        required: false,
                                        validate: {
                                            acceptedFormats: (files) => {
                                                if (files?.name) {
                                                    return ["jpeg", "png", "gif", "jpg"].includes(
                                                        files.name.split(".")[files.name.split(".").length - 1].toString()
                                                    );
                                                }
                                            },
                                        },
                                    })}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <Uploader
                                            action=""
                                            draggable
                                            autoUpload={false}
                                            fileListVisible={false}
                                            multiple={true}
                                            onChange={handleimagechange}
                                        >
                                            <div
                                                style={{
                                                    height: 120,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <span>
                                                    Click here or drag and drop the image to upload
                                                </span>
                                            </div>
                                        </Uploader>
                                    )}
                                />
                                <div className="d-flex justify-content-center">
                                    {errors?.userimage && (
                                        <span className="text-danger">
                                            Please upload jpeg,png,jpg gif type of files
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="col-12 pt-3">
                                <Form.Label>
                                    <Trans i18nKey="name" defaults="Name" />
                                    <span className="text-danger">*</span>
                                </Form.Label>
                                <Form.Control
                                    placeholder="Name"
                                    className=""

                                    type="text"
                                    {...register("name", {
                                        required: true,
                                        // pattern: /[a-zA-Z][a-zA-Z,0-9 ]{3,100}$/,
                                        validate: {
                                            emptyValue: (v) => {
                                                return v.replace(/\s/g, "").length > 2;
                                            },
                                        },
                                    })}
                                    onChange={(val) => {
                                        changeusrname(val)

                                        setValue('name', val);
                                    }}

                                />
                                {errors.name?.type === "required" && (
                                    <span className="text-danger">{"Please Enter Name"}</span>
                                )}
                                {errors.name?.type === "emptyValue" && (
                                    <span className="text-danger">
                                        {"Name Should Contain Min 3 Characters"}
                                    </span>
                                )}
                            </div>
                            <div className="col-6 pt-3 d-flex align-items-center justfy-content-center">
                                <Form.Group className="w-100">
                                    <Form.Label>
                                        <Trans i18nKey="selectColour" defaults="Select Color" />
                                    </Form.Label>
                                    <Controller
                                        control={control}
                                        name="userColor"
                                        refs={register("userColor")}
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <SelectPicker
                                                data={users_colors}
                                                className="w-100"
                                                cleanable={false}
                                                block={true}
                                                defaultValue={"#922B21"}
                                                onSelect={setselectcolor}
                                                onChange={onChange}
                                                placement="auto"
                                            />
                                        )}
                                    />
                                </Form.Group>
                            </div>
                            <div className="col-3 d-flex align-items-center pt-3">
                                <div
                                    className="ms-3"
                                    style={{
                                        width: "60px",
                                        height: "25px",
                                        backgroundColor: selectcolor,
                                        marginTop: "18px",
                                    }}
                                ></div>
                            </div>
                            <div className="col-3 d-flex align-items-center pt-3">
                                <span
                                    className="reviewName"
                                    style={{
                                        color: selectcolor,
                                        backgroundColor: selectcolor + 40,
                                        marginTop: "18px",
                                    }}
                                >
                                    {userName}
                                </span>
                            </div>
                            <div className="col-12 pt-3">
                                <Form.Label>
                                    <Trans i18nKey="mobile" defaults="Mobile" />
                                </Form.Label>
                                <Controller
                                    control={control}
                                    name="mobileno"
                                    refs={register("mobileno")}
                                    rules={{
                                        required: false,
                                        validate: (value) => {
                                            if (value) {
                                                return isValidPhoneNumber(String(value));
                                            }
                                        },
                                    }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <PhoneInput
                                            onChange={onChange}
                                            defaultCountry={userDocument?.coutryCode}
                                            value={""}
                                        />
                                    )}
                                />
                            </div>
                            {errors.Mobile?.type === "validate" && (
                                <span className="text-danger">
                                    {"Please Enter Valid Mobile Number"}
                                </span>
                            )}
                            <div className="col-12 pt-3">
                                <Form.Label>
                                    <Trans i18nKey="email" defaults="Email" />
                                    <span className="text-danger">*</span>
                                </Form.Label>
                                <Form.Control
                                    type="text"

                                    {...register("email", {
                                        required: true,
                                        validate: {
                                            validmail: (mail) => {
                                                let mailregex =
                                                    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z-]+)*$/;
                                                // let mailregex =
                                                //   /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))$/;
                                                if (mail.trim()) {
                                                    return mailregex.test(mail.trim());
                                                }
                                            },
                                            emptyValue: (v) => v.replace(/\s/g, "") !== "",
                                            // acceptedemail: (v) =>
                                            //     NotaccptedMails.indexOf(v.split("@").pop().trim()) ==
                                            //     -1,
                                        },
                                    })}
                                    placeholder=" Email"
                                />
                                {errors.email?.type === "required" && (
                                    <span className="mt-2  text-danger">{"Please Enter Email"}</span>
                                )}
                                {errors.email?.type === "emptyValue" && (
                                    <span className="mt-2  text-danger">{"Please Enter Email"}</span>
                                )}
                                {errors.email?.type === "validmail" && (
                                    <span className="text-danger">{"Please Enter Valid Email"}</span>
                                )}

                            </div>
                            <div className="col-12 pt-3">
                                <Form.Label>
                                    <Trans i18nKey="selectRole" defaults="Select Role" />
                                    <span className="text-danger">*</span>
                                </Form.Label>
                                <Controller
                                    control={control}
                                    name="roleID"
                                    refs={register("roleID", { required: true })}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <SelectPicker
                                            data={rolesList}
                                            className="w-100"
                                            block
                                            cleanable={false}
                                            onChange={onChange}

                                            placement="auto"
                                        />
                                    )}
                                />

                                {errors?.Role && (
                                    <span className="text-danger text-capitalize">
                                        Please Select Role
                                    </span>
                                )}
                            </div>
                            <div className="col-12 pt-3">
                                <Form.Label>
                                    <Trans i18nKey="userCode" defaults="User Code" />
                                    <span className="text-danger">*</span>
                                </Form.Label>
                                <Form.Control
                                    type="text"

                                    {...register("usercode", {
                                        required: true,
                                        validate: {
                                            emptyValue: (v) => v.replace(/\s/g, "") !== "",

                                        },
                                    })}
                                    placeholder="User Code"
                                />
                                {errors.email?.type === "required" && (
                                    <span className="mt-2  text-danger">{"Please Enter Email"}</span>
                                )}
                                {errors.email?.type === "emptyValue" && (
                                    <span className="mt-2  text-danger">{"Please Enter Email"}</span>
                                )}
                                {errors.email?.type === "validmail" && (
                                    <span className="text-danger">{"Please Enter Valid Email"}</span>
                                )}

                            </div>
                            <div className="col-12 pt-3">
                                <Form.Label>
                                    <Trans i18nKey="timeZone" defaults="Time Zone" />
                                </Form.Label>
                                <Controller
                                    control={control}
                                    name="timezone"
                                    refs={register("timezone")}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <TimeZonedropdown
                                            // defaultValue={
                                            //     userDetails?.calendarSettings?.timeZoneFullName
                                            // }
                                            defaultValue={userDocument?.timeZone}
                                            onChange={onChange}

                                        />
                                    )}
                                />
                            </div>

                            <div className="col-12 pt-3">
                                <Form.Label>
                                    <Trans i18nKey="location" defaults="Location" />
                                </Form.Label>
                                <LocationAutocomplete className="w-100" />
                            </div>

                        </div>

                    </Form>

                </Modal.Body>
                <Modal.Footer>
                    <button className='btn btn-secodary btn-sm' onClick={handleModalClose}>
                        <Trans i18nKey="cancel" defaults="Cancel" />
                    </button>
                    <button
                        className='btn btn-primary btn-sm' onClick={handleSubmit(handleFormSubmit)}>
                        <Trans i18nKey="save" defaults="Save" />
                    </button>
                </Modal.Footer>
            </Modal >

        </>
    );
}
export default CreateUser;