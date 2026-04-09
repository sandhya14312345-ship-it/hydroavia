

import {
    Form, SelectPicker, Uploader, CheckPicker
} from 'rsuite';
import PropTypes from "prop-types";
import { useState, useCallback, useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
    Trans, useTranslation
} from "react-i18next";
import PhoneInput from '../../utilities/PhoneInput';
import en from "react-phone-number-input/locale/en.json";
import {
    isValidPhoneNumber,
    parsePhoneNumber,
    getCountryCallingCode,
} from "react-phone-number-input";
import countryList from "react-select-country-list";
import { useUpdateUserPersonalDetailsMutation } from '../../services/users/userservice';
import { ToasterNotifications } from '../../utilities/ToasterNotifications';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';


function PersonalDetailsEdit({ setOpenuseredit, pageUserDetails }) {
    const { i18n } = useTranslation();
    const [updateUserPersonalDetails] = useUpdateUserPersonalDetailsMutation()
    const [selectcolor, setselectcolor] = useState(pageUserDetails?.userColor);
    const countryNameoptions = useMemo(() => countryList().getData(), []);
    const [userName, setUserName] = useState('')
    const [userLogo, setUserLogo] = useState("/images/" + pageUserDetails?.profileImage)
    const users_colors = [
        { label: "Red", value: "#922B21" },
        { label: "Dark Orchid", value: "#6C3483" },
        { label: "Blue", value: "#1F618D" },
        { label: "Pale Green", value: "#117A65" },
        { label: "Light Goldenrod", value: "#B7950B" },
        { label: "Coral", value: "#A04000" },
        { label: "Light Dark", value: "#283747" },
    ];

    const languageOptions = [
        { label: "English (United States)", value: "en-us" },
        { label: "English (United Kingdom)", value: "en-uk" },
        { label: "French", value: "fr" },
        { label: "German", value: "de" },
        { label: "Spanish (Spain)", value: "es" },
        { label: "Japanese", value: "ja" },
        { label: "Telugu", value: "te" }
    ];

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors },
        getValues
    } = useForm();


    useEffect(() => {
        if (pageUserDetails) {
            setValue('userColor', pageUserDetails?.userColor)
            setValue('language', pageUserDetails?.languageCode)
            setValue('mobileno', pageUserDetails?.phone?.internationalPhoneCode + pageUserDetails?.phone?.phone)

        }
    }, [pageUserDetails])

    const handleFormSubmit = async (formData) => {
        formData['userID'] = pageUserDetails?._id
        if (formData["mobileno"]) {
            let mobilenumber = parsePhoneNumber(String(formData.mobileno));
            formData["MobileNumber"] = mobilenumber?.nationalNumber;
            formData["internationalPhoneCode"] =
                "+" + mobilenumber?.countryCallingCode;
            formData["origin"] = mobilenumber?.country;
            formData["originname"] = en[mobilenumber?.country];
        } else {
            formData["MobileNumber"] = "";
            formData["origin"] = pageUserDetails?.countryCode;
            formData["originname"] = countryNameoptions.find(
                (country) => country?.value == pageUserDetails?.countryCode
            )?.label;
            formData["internationalPhoneCode"] =
                getCountryCallingCode(pageUserDetails?.countryCode);
        }

        if (formData?.userimage?.length > 0) {
            formData["imgname"] = formData.userimage.at(-1).name
                ? formData.userimage.at(-1).name
                : formData.userimage;
            formData["image64base"] = userLogo;
        } else {
            formData["imgname"] = "";
            formData["image64base"] = "";
        }

        console.log(formData)


        updateUserPersonalDetails(formData).then(res => {
            console.log(res)

            if (res?.data?.status) {
                i18n.changeLanguage(formData["language"]?.replace("-", "_") || "en_us");
                ToasterNotifications({
                    type: "success",
                    message: "Personal details updated successfully",
                    options: { position: "top-right", autoClose: 5000 },
                });
            } else {
                ToasterNotifications({
                    type: "error",
                    message: "Try again later!",
                    options: { position: "top-right", autoClose: 5000 },
                });
            }

            setOpenuseredit(false)
        })
            .catch(err => {
                console.log(err)
            })
    }


    const handleimagechange = useCallback(async (imgfile) => {
        setValue("userimage", imgfile[imgfile.length - 1]);

        const file = imgfile[imgfile.length - 1]?.blobFile;
        setUserLogo("data:image/jpeg;base64," + (await getBase64File(file)));

    }, []);
    function getBase64File(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(";base64,").pop());
            reader.onerror = (error) => reject(error);
        });
    }


    return (
        <>
            <div className='row'>
                <div className='col-6'>
                    <div className="d-flex align-items-center gap-3 mb-5">
                        <span
                            className={`IconArea actionIcon actionIcon-sm  m-2`}
                            onClick={() => setOpenuseredit(false)}
                        >

                            <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                        </span>
                        <div className="blue-accent"></div>
                        <h2 className="h3 fw-bold mb-0">Personal Details</h2>
                    </div>
                </div>
                <div className='col-6'>
                    <button className='btn btn-sm btn-primary shadow-sm float-end' onClick={handleSubmit(handleFormSubmit)} ><Trans i18nKey="edit" defaults="Edit" /></button>
                </div>
            </div>
            <Form fluid onSubmit={handleSubmit(handleFormSubmit)} >
                <div className='row mx-0 w-100'>
                    <div className="col-2 pt-3">
                        <div className="position-relative rounded-3 overflow-hidden" style={{ height: '110px' }}>
                            <img src={userLogo} className="w-100 h-100 object-fit-cover" />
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
                                name="userimage"
                                refs={register("userimage", {
                                    required: false,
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

                                        autoUpload={false}
                                        accept=".jpeg,.jpg,.png,.gif"
                                        multiple={false}
                                        onChange={(val) => {
                                            handleimagechange(val);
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
                            defaultValue={pageUserDetails?.name}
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

                </div>
                <div className='row mx-0 w-100'>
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
                                    value={pageUserDetails?.phone?.internationalPhoneCode + pageUserDetails?.phone?.phone}
                                    defaultCountry={pageUserDetails?.countryCode}

                                />
                            )}
                        />
                    </div>
                    {errors.mobileno?.type === "validate" && (
                        <span className="text-danger">
                            {"Please Enter Valid Mobile Number"}
                        </span>
                    )}
                </div>

                <div className='row mx-0 w-100'>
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
                                        defaultValue={pageUserDetails?.userColor}
                                        className="w-100"
                                        cleanable={false}
                                        block={true}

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

                </div>
                <div className='row mx-0 w-100'>

                    <div className="col-12 pt-3">
                        <Form.Label>
                            <Trans i18nKey="selectLanguage" defaults="Select Language" />
                            <span className="text-danger">*</span>
                        </Form.Label>
                        <Controller
                            control={control}
                            name="language"
                            refs={register("language", { required: true })}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <SelectPicker
                                    data={languageOptions}
                                    className="w-100"
                                    block
                                    cleanable={false}
                                    onChange={onChange}
                                    defaultValue={pageUserDetails?.languageCode}
                                    placement="auto"
                                />
                            )}
                        />

                        {errors?.Role && (
                            <span className="text-danger text-capitalize">
                                <Trans i18nKey='pleaseSelectLanguage' default="Please select language" />
                            </span>
                        )}
                    </div>

                </div>

            </Form>

        </>
    );
}

export default PersonalDetailsEdit;

PersonalDetailsEdit.propTypes = {
    setOpenuseredit: PropTypes.func,
    pageUserDetails: PropTypes.object,
};