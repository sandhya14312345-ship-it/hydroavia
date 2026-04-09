
import TimeZonedropdown from '../../utilities/TimeZonedropdown';
import countryList from "react-select-country-list";

import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Trans } from "react-i18next";
import en from "react-phone-number-input/locale/en.json";
import {
    isValidPhoneNumber,
    parsePhoneNumber,
    getCountryCallingCode,
} from "react-phone-number-input";

import {
    Form, SelectPicker, Uploader
} from 'rsuite';
import PhoneInput from '../../utilities/PhoneInput';

function CompanyInfoEdit({ comapnyLogo, comapnyImage, userDetails }) {

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors },
        getValues,
        trigger,
    } = useForm();


    const currencylist = Intl.supportedValuesOf("currency").map(code => ({
        value: code,
        label: `${new Intl.DisplayNames(["en"], { type: "currency" }).of(code)} - ${code}`
    }));

    const defaultdateformat = [
        { label: "DD/MM/YYYY", value: "en-in" },
        { label: "MM/DD/YYYY", value: "en-us" },
        { label: "YYYY-MM-DD", value: "en-ca" },
    ];
    const countryNameList = useMemo(() => countryList().getData(), []);
    const conutryNames = countryNameList?.map((x) => ({ label: x?.label, value: x?.label }))
    const handleimagechange = () => {

    }
    return (
        <> <div className='row mx-0 w-100'>
            <div className="col-2 pt-3">
                <div className="position-relative rounded-3 overflow-hidden" style={{ height: '110px' }}>
                    <img src={comapnyImage} className="w-100 h-100 object-fit-cover" />
                    <div className="position-absolute inset-0 bg-dark opacity-25"></div>
                    <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center">
                        <span className="badge bg-white bg-opacity-10 text-white border border-white border-opacity-25 px-3 py-2 fw-bold">Enterprise View</span>
                    </div>
                </div>
            </div>
            <div className="col-10 pt-3">
                <Form.Group className="w-100">

                    <Controller
                        control={control}
                        name="comapnyImage"
                        refs={register("comapnyImage", {
                            required: true,
                            validate: {
                                acceptedFormats: (files) => {
                                    // if (files) {
                                    //     return ["jpeg", "png", "gif", "jpg", "gif"].includes(
                                    //         files.name.split(".")[1].toString()
                                    //     );
                                    // }
                                },
                            },
                        })}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <Uploader
                                action=""
                                draggable
                                className='w-100'
                                autoUpload={false}
                                accept=".jpeg,.jpg,.png,.gif"
                                inputProps={{
                                    webkitdirectory: 'true',
                                    directory: 'true'
                                }}

                                onChange={(val) => {
                                    handleimagechange('comapnyImage', val);
                                    onChange(val)
                                }}

                            >
                                <div
                                    style={{
                                        height: 110,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <span>Click or Drag files to this area to upload</span>
                                </div>
                            </Uploader>
                        )}
                    />
                </Form.Group>
                <div className="d-flex justify-content-center">
                    {errors?.comapnyImage && (
                        <span className="text-danger">

                            <Trans i18nKey="PleaseUploadComapnyImage" defaults="Please upload comapny image" />
                        </span>
                    )}
                </div>
            </div>
        </div>
            <div className='row mx-0 w-100'>
                <div className="col-2 pt-3">
                    <div className="position-relative rounded-3 overflow-hidden" style={{ height: '110px' }}>
                        <img src={comapnyLogo} className="w-100 h-100 object-fit-cover" />
                        <div className="position-absolute inset-0 bg-dark opacity-25"></div>
                        <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center">
                            <span className="badge bg-white bg-opacity-10 text-white border border-white border-opacity-25 px-3 py-2 fw-bold">Enterprise View</span>
                        </div>
                    </div>
                </div>
                <div className="col-10 pt-3">
                    <Form.Group className="w-100">

                        <Controller
                            control={control}
                            name="comapnyLogo"
                            refs={register("comapnyLogo", {
                                required: true,
                                validate: {

                                },
                            })}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Uploader
                                    action=""
                                    draggable
                                    className='w-100'
                                    autoUpload={false}
                                    accept=".jpeg,.jpg,.png,.gif"
                                    inputProps={{
                                        webkitdirectory: 'true',
                                        directory: 'true'
                                    }}

                                    onChange={(val) => {
                                        handleimagechange("comapnyLogo", val);
                                        onChange(val)
                                    }}

                                >
                                    <div
                                        style={{
                                            height: 110,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <span>Click or Drag files to this area to upload</span>
                                    </div>
                                </Uploader>
                            )}
                        />
                    </Form.Group>
                </div>
                <div className="d-flex justify-content-center">
                    {errors?.comapnyLogo && (
                        <span className="text-danger">

                            <Trans i18nKey="PleaseUploadComapnyLogo" defaults="Please upload comapny logo" />
                        </span>
                    )}
                </div>
            </div>
            <div className='row mx-0 w-100'>
                <div className="col-12 pt-3">
                    <Form.Label>
                        <Trans i18nKey="name" defaults="Name" />
                        <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                        placeholder="Name"
                        className="w-100"

                        type="text"
                        {...register("companyName", {
                            required: true,
                            // pattern: /[a-zA-Z][a-zA-Z,0-9 ]{3,100}$/,
                            validate: {
                                emptyValue: (v) => {
                                    return v.replace(/\s/g, "").length > 2;
                                },
                            },
                        })}


                    />
                    {errors.companyName?.type === "required" && (
                        <span className="text-danger">{"Please Enter Name"}</span>
                    )}
                    {errors.companyName?.type === "emptyValue" && (
                        <span className="text-danger">
                            {"Name Should Contain Min 3 Characters"}
                        </span>
                    )}
                </div>

            </div>


            <div className="row mx-0 pt-4 w-100">
                <div className='col-6'>

                    <Form.Label> <Trans i18nKey="companyUrl" defaults="Company URL"></Trans> <span className="text-danger"> {"*"} </span></Form.Label>
                    <Form.Control
                        type="text"
                        name="companyurl"
                        placeholder="Enter url"

                        {...register("companyurl", {
                            required: true,
                            validate: {

                                isEmpty: (v) => {
                                    return v.replace(/\s/g, '') != ""
                                },
                                isValid: (v) => /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/.test(v)
                            },
                        })}
                    >

                    </Form.Control>
                    <div>

                        {["isEmpty", "required"].includes(errors?.companyurl && errors?.companyurl?.type) && (<span className="text-danger"><Trans i18nKey="pleaseEnterCompanyUrl" defaults="Please enter company url"></Trans></span>)}
                        {errors?.companyurl && errors?.companyurl?.type === "isValid" && (<span className="text-danger"> <Trans i18nKey="pleaseEnterValidCompanyUrl" defaults="Please enter valid company URL"></Trans></span>)}
                    </div>

                </div>

                <div className="col-6">

                    <Form.Label> <Trans i18nKey="currency" defaults="Currency"></Trans></Form.Label>

                    <Controller
                        control={control}
                        name="currency"
                        refs={register("currency")}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <SelectPicker
                                className="w-100"
                                data={currencylist}
                                // defaultValue={ value ? value : userDetails?.productSettings?.defaultCurrency}
                                value={value}
                                cleanable={false}
                                onChange={onChange}
                                placement="auto"
                                block
                            />
                        )}
                    />

                </div>
            </div>

            <div className="row mx-0 pt-4 w-100">
                <div className='col-6'>

                    <Form.Label> <Trans i18nKey="country" defaults="Country"></Trans></Form.Label>

                    <Controller
                        control={control}
                        name="companycountry"
                        refs={register("companycountry")}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <SelectPicker
                                data={conutryNames}
                                defaultValue={userDetails?.companyCountry}
                                className="w-100"
                                cleanable={false}
                                onChange={onChange}
                                placement="auto"
                                block
                            />
                        )}

                    />

                </div>
                <div className='col-6'>

                    <Form.Label> <Trans i18nKey="defaultDateFormat" defaults="Default Date Format"></Trans></Form.Label>

                    <Controller
                        control={control}
                        name="companydateformat"
                        refs={register("companydateformat")}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <SelectPicker
                                data={defaultdateformat}
                                className="w-100"
                                onChange={onChange}
                                cleanable={false}
                                block
                                defaultValue={userDetails?.companydefaultDateFormat}
                            />
                        )}

                    />

                </div>

            </div>
            <div className="row mx-0  w-100">
                <div className="col-6">


                    <Form.Label>
                        <Trans i18nKey="timeZone" defaults="Time Zone" />
                    </Form.Label>
                    <Controller
                        control={control}
                        name="compnaytimezone"
                        refs={register("compnaytimezone")}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <TimeZonedropdown
                                defaultValue={
                                    userDetails?.calendarSettings?.timeZoneFullName
                                }
                                //   defaultValue={userDetails?.timeZone}
                                onChange={onChange}

                            />
                        )}
                    />
                </div>
                <div className='col-6'>

                    <Form.Label> <Trans i18nKey="companyType" defaults="Comapny Type"></Trans></Form.Label>

                    <Controller
                        control={control}
                        name="companyType"
                        refs={register("companyType")}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <SelectPicker
                                data={["Constrtruction", "Tunnel", "Forest", "Tower"]?.map(e => { return { label: e, value: e } })}
                                className="w-100"
                                onChange={onChange}
                                cleanable={false}
                                block
                                defaultValue={"Constrtruction"}
                            />
                        )}

                    />

                </div>

            </div>
            <div className="row mx-0  w-100">
                <div className='col-12'>
                    <label class="form-label">      <Trans i18nKey="description" defaults="Description" /></label>
                    <textarea className="form-control" rows="3" name={`description`}
                        {...register(`companydescription`, {
                            required: false,
                        })}></textarea>
                </div></div>
            <div className="row mx-0  w-100">
                <div className="col-6 ">
                    <Form.Label >
                        <Trans i18nKey="mobile" defaults="Mobile" />
                    </Form.Label>

                    <Controller
                        control={control}
                        name="companymobileno"
                        refs={register("companymobileno")}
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
                                defaultCountry={userDetails?.companyCountryCode}
                                value={""}
                                className="w-100"
                                block
                            />
                        )}
                    />
                </div>
                {errors?.companymobileno?.type === "validate" && (
                    <span className="text-danger">
                        {"Please Enter Valid Mobile Number"}
                    </span>
                )}
                <div className="col-6 ">
                    <Form.Label>
                        <Trans i18nKey="email" defaults="Email" />
                        <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                        type="text"
                        className='w-100'
                        {...register("comapnyemail", {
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
                    {errors.comapnyemail?.type === "required" && (
                        <span className="pt-4  text-danger">{"Please Enter Email"}</span>
                    )}
                    {errors.comapnyemail?.type === "emptyValue" && (
                        <span className="pt-4  text-danger">{"Please Enter Email"}</span>
                    )}
                    {errors.comapnyemail?.type === "validmail" && (
                        <span className="text-danger">{"Please Enter Valid Email"}</span>
                    )}

                </div>


            </div>
        </>
    );
}

export default CompanyInfoEdit;


