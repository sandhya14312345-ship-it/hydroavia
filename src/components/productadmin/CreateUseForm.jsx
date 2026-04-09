
import {
     Form, SelectPicker, Uploader
} from 'rsuite';
import PropTypes from "prop-types";
import  { useState, useEffect, useCallback } from 'react';

import { Trans } from "react-i18next";
import { useGetrolelistQuery } from '../../services/roles/roleservice';

import PhoneInput from '../../utilities/PhoneInput';
import {
    isValidPhoneNumber,
    parsePhoneNumber,
    getCountryCallingCode,
} from "react-phone-number-input";
import LocationAutocomplete from '../../utilities/LocationInput';
import TimeZonedropdown from '../../utilities/TimeZonedropdown';

function CreateUseForm({ Controller, control, register, errors, userDocument, setValue, userImage, handleimagechange,userDetails }) {
    const [selectcolor, setselectcolor] = useState("#922B21");
    const [rolesList, setrolesList] = useState([]);
    const [userName, setUserName] = useState('')
    const { data: roleData, error, isLoading } = useGetrolelistQuery();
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


    const IMAGE_BASE = "/images";

    useEffect(() => {
        setValue('timezone', userDocument?.timeZone)

    }, [])

    console.log(errors)

    return (
        <>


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
                                onChange={(val) => { handleimagechange("userimage", val); onChange(val) }}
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
                        {...register("username", {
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
                    {errors.username?.type === "required" && (
                        <span className="text-danger">{"Please Enter Name"}</span>
                    )}
                    {errors.username?.type === "emptyValue" && (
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
                        name="usermobileno"
                        refs={register("usermobileno")}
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
                {errors.usermobileno?.type === "validate" && (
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

                        {...register("useremail", {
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
                    {errors.useremail?.type === "required" && (
                        <span className="mt-2  text-danger">{"Please Enter Email"}</span>
                    )}
                    {errors.useremail?.type === "emptyValue" && (
                        <span className="mt-2  text-danger">{"Please Enter Email"}</span>
                    )}
                    {errors.email?.type === "validmail" && (
                        <span className="text-danger">{"Please Enter Valid Email"}</span>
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
                        name="usertimezone"
                        refs={register("usertimezone")}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <TimeZonedropdown
                                defaultValue={
                                    userDetails?.calendarSettings?.timeZoneFullName
                                }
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

        </>
    );
}
export default CreateUseForm;


