
import { useState } from 'react';
import { Palette, ImageIcon, Globe } from 'lucide-react';
import {
    Form, Uploader
} from 'rsuite';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import PropTypes from "prop-types";
import {
    Trans
} from "react-i18next";
import { useSelector } from 'react-redux';

const CompanyThemeForm = ({ Controller, control, register, errors, userDocument, setValue, userImage, handleimagechange, userDetails, defaultheme }) => {

    return (
        <div className="container py-5 animate-fade-in  mx-0">

            <div className="card card-hydro border-0 overflow-hidden mb-5">
                <div className="table-responsive">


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
                                                        defaultValue={defaultheme?.themecolor}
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
                                        <img src={defaultheme?.landingPageImage} className="rounded border shadow-sm object-fit-cover" style={{ width: '100px', height: '50px' }} />
                                    </div>

                                </td>

                                <td className="px-4 py-4">

                                    <div className="col-12 pt-3">
                                        <Form.Group className="w-100">

                                            <Controller
                                                control={control}
                                                name="landingPageImage"
                                                refs={register("landingPageImage", {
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
                                        <div className="d-flex justify-content-center">
                                            {errors?.landingPageImage && (
                                                <span className="text-danger">
                                                   
                                                     <Trans i18nKey="PleaseUploadLoginPageBackgroundImage" defaults=" Please upload Login Page Background Image" />
                                                </span>
                                            )}
                                        </div>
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
                                        <img src={defaultheme?.favicon} alt="Favicon" className="rounded border shadow-sm object-fit-contain p-1" style={{ width: '40px', height: '40px' }} />
                                    </div>

                                </td>
                                <td className="px-4 py-4">

                                    <div className="col-12 pt-3">
                                        <Form.Group className="w-100">

                                            <Controller
                                                control={control}
                                                name="favicon"
                                                refs={register("favicon", {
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
                                        {errors?.favicon && (
                                            <span className="text-danger">
                                                 <Trans i18nKey="pleaseUploadFavicon" defaults="Please upload Favicon" />
                                            </span>
                                        )}
                                    </div>

                                </td>

                            </tr>
                        </tbody>
                    </table>

                </div>
            </div>


        </div>
    );
};

export default CompanyThemeForm;


