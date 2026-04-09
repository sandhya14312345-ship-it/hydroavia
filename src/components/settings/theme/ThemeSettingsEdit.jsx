
import { useState } from 'react';
import { Palette, ImageIcon, Globe, Edit3 } from 'lucide-react';
import {
    Form, SelectPicker, Uploader, CheckPicker
} from 'rsuite';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import PropTypes from "prop-types";
import { useForm, Controller } from 'react-hook-form';
import {
    Trans
} from "react-i18next";

import { useUpdateCompanyThemesMutation } from '../../../services/theme/themeService';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { ToasterNotifications } from '../../../utilities/ToasterNotifications';

const ThemeSettingsEdit = ({ setIsEditing, themeData }) => {
    const [settings, setSettings] = useState(themeData);
    const [updateCompanyThemes] = useUpdateCompanyThemesMutation()

    const getLightColor = (hex) => `${hex}15`;

    const applyTheme = (color) => {
        document.documentElement.style.setProperty('--primary-color', color);
        document.documentElement.style.setProperty('--primary-color-light', getLightColor(color));
    };

    const handleCancel = () => setIsEditing(true);

    const {
        register,
        control,
        handleSubmit,

        formState: { errors },

    } = useForm();

    const handleimagechange = async (name, imgfile) => {

        const file = imgfile[imgfile.length - 1]?.blobFile;
        const imgblob = await getBase64File(file)
        setSettings(prev => ({ ...prev, [name]: "data:image/jpeg;base64," + imgblob }));

    };

    function getBase64File(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(";base64,").pop());
            reader.onerror = (error) => reject(error);
        });
    }

    console.log(settings)
    const handleFormSubmit = async (formData) => {
        console.log(formData)
        formData["companyID"] =themeData?.companyID
        if (formData?.landingPageImage) {
            formData["landingPageImageName"] = formData.landingPageImage.at(-1).name;
            formData["landingPageImageBase64"] = settings.landingPageImage
        }
        if (formData?.favicon) {
            formData["faviconName"] = formData.favicon.at(-1).name;
            formData["faviconBase64"] = settings.favicon
        }
        delete formData.landingPageImage;
        delete formData.favicon;
        updateCompanyThemes(formData).then(res => {
            console.log(res)

            if (res?.data?.status) {

                ToasterNotifications({
                    type: "success",
                    message: "Password updated successfully",
                    options: { position: "top-right", autoClose: 5000 },
                });
            } else {
                ToasterNotifications({
                    type: "error",
                    message: res?.data?.error,
                    options: { position: "top-right", autoClose: 5000 },
                });
            }
            setIsEditing(true)

        })
            .catch(err => {
                console.log(err)
            })

    }
    return (
        <div className="container py-5 animate-fade-in  mx-0">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3">
                <div className='d-flex flex-column flex-md-row justify-content-center '>
                    <span
                        className={`IconArea actionIcon actionIcon-sm  m-2`}
                        onClick={handleCancel}
                    >

                        <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                    </span>
                    <h1 className="h3 fw-bold mb-1 "> <Trans i18nKey="themeSettings" defaults="Theme Settings" /></h1>
                </div>

                <div className="d-flex gap-2">

                    <button onClick={handleSubmit(handleFormSubmit)} className="btn btn-primary btn-sm shadow-sm">
                        <Trans i18nKey="save" defaults="Save" />
                    </button>

                </div>
            </div>

            <div className="card card-hydro border-0 overflow-hidden mb-5">
                <div className="table-responsive">
                    <Form fluid onSubmit={handleSubmit(handleFormSubmit)} >

                        <table className="table  align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="px-4 py-3 fw-bold text-secondary small text-uppercase" style={{ letterSpacing: '0.05em' }}>Branding Asset</th>
                                    <th className="px-4 py-3 fw-bold text-secondary small text-uppercase" style={{ letterSpacing: '0.05em' }}>Configuration</th>
                                    <th className="px-4 py-3 fw-bold text-secondary small text-uppercase" style={{ letterSpacing: '0.05em' }}></th>

                                </tr>
                            </thead>
                            <tbody>
                                {/* Theme Color */}
                                <tr>
                                    <td className="px-4 py-4">
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="p-2 rounded-3" style={{ backgroundColor: 'var(--primary-color-light)' }}>
                                                <Palette size={20} style={{ color: 'var(--primary-color)' }} />
                                            </div>
                                            <div>
                                                <div className="fw-bold small">  <Trans i18nKey="themeColor" defaults="Theme Color" /></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 border-0">
                                        <div className="d-flex align-items-center gap-3">
                                            <Controller
                                                name="themeColor"
                                                control={control}
                                                render={({ field }) => (
                                                    <div className="d-flex align-items-center gap-2">
                                                        <input
                                                            type="color"
                                                            className="form-control form-control-color border-0 p-0 rounded"
                                                            style={{ width: "24px", height: "24px", cursor: "pointer" }}
                                                            {...field}
                                                            defaultValue={themeData?.themeColor}
                                                        />
                                                        <span className="text-secondary small text-uppercase font-monospace">
                                                            {field.value}
                                                        </span>
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">

                                    </td>

                                </tr>
                                {/* Landing Page Image */}
                                <tr>
                                    <td className="px-4 py-4">
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="p-2 rounded-3 bg-purple-subtle text-purple">
                                                <ImageIcon size={20} />
                                            </div>
                                            <div>
                                                <div className="fw-bold small">   <Trans i18nKey="loginPageBackgroundImage" defaults="Login Page Background Image" /></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">

                                        <div className="d-flex align-items-center gap-3">
                                            <img src={settings.landingPageImage} alt="Hero" className="rounded border shadow-sm object-fit-cover" style={{ width: '100px', height: '50px' }} />
                                        </div>

                                    </td>

                                    <td className="px-4 py-4">

                                        <div className="col-12 pt-3">
                                            <Form.Group className="w-100">

                                                <Controller
                                                    control={control}
                                                    name="landingPageImage"
                                                    refs={register("landingPageImage", {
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
                                                            className='w-100'
                                                            autoUpload={false}
                                                            accept=".jpeg,.jpg,.png,.gif"
                                                            multiple={false}
                                                            onChange={(val) => {
                                                                handleimagechange("landingPageImage", val);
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

                                    </td>

                                </tr>
                                {/* Favicon */}
                                <tr>
                                    <td className="px-4 py-4">
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="p-2 rounded-3 bg-info-subtle text-info">
                                                <Globe size={20} />
                                            </div>
                                            <div>
                                                <div className="fw-bold small">  <Trans i18nKey="favicon" defaults="Favicon" /></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">

                                        <div className="d-flex align-items-center gap-3">
                                            <img src={settings.favicon} alt="Favicon" className="rounded border shadow-sm object-fit-contain p-1" style={{ width: '40px', height: '40px' }} />
                                        </div>

                                    </td>
                                    <td className="px-4 py-4">

                                        <div className="col-12 pt-3">
                                            <Form.Group className="w-100">

                                                <Controller
                                                    control={control}
                                                    name="favicon"
                                                    refs={register("favicon", {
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
                                                            className='w-100'
                                                            autoUpload={false}
                                                            accept=".jpeg,.jpg,.png,.gif"
                                                            multiple={false}
                                                            onChange={(val) => {
                                                                handleimagechange("favicon", val);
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

                                    </td>

                                </tr>
                            </tbody>
                        </table>
                    </Form>
                </div>
            </div>


        </div>
    );
};

export default ThemeSettingsEdit;


