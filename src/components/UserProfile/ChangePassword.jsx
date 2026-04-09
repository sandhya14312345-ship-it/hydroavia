import {
    Lock,
    Eye,
    EyeOff,
    Shield
} from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { Trans } from 'react-i18next';
import { useUpdateUserPasswordMutation } from '../../services/users/userservice';
import CryptoJS from "crypto-js";
import { ToasterNotifications } from '../../utilities/ToasterNotifications';


function ChangePassword() {
    const [updateUserPassword] = useUpdateUserPasswordMutation()
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });

    const togglePassword = (field) => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm();

    const newPassword = watch("newPassword");

    const onSubmit = async (data) => {
        console.log("Form Data:", data);
        updateUserPassword(
            { body: CryptoJS.AES.encrypt(JSON.stringify(data), "Coartha").toString() }
        ).then(res => {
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

        })
            .catch(err => {
                console.log(err)
            })
    }


    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>

            <div className='row'>
                <div className='col-6'>
                    <div className="d-flex align-items-center gap-3 mb-5">
                        <div className="blue-accent"></div>
                        <h2 className="h3 fw-bold mb-0">Change Paaword</h2>
                    </div>
                </div>
                <div className='col-6'>
                    <button className='btn btn-sm btn-primary shadow-sm float-end' onClick={handleSubmit(onSubmit)} ><Trans i18nKey="save" defaults="Save" /></button>
                </div>
            </div>

            <form className="row g-4" onSubmit={handleSubmit(onSubmit)}>

                {/* Current Password */}
                <div className="col-12">
                    <label className="form-label mb-2">Current Password</label>
                    <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                            <Lock size={16} />
                        </span>
                        <input
                            type={showPasswords.current ? "text" : "password"}
                            className="form-control border-start-0 ps-0"
                            placeholder="Enter current password"
                            {...register("currentPassword", {
                                required: "Current password is required"
                            })}
                        />
                        <button
                            type="button"
                            className="btn btn-outline-secondary border-start-0"
                            onClick={() => togglePassword('current')}
                        >
                            {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.currentPassword && (
                        <small className="text-danger">
                            {errors.currentPassword.message}
                        </small>
                    )}
                </div>

                {/* New Password */}
                <div className="col-md-6">
                    <label className="form-label mb-2">New Password</label>
                    <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                            <Lock size={16} />
                        </span>
                        <input
                            type={showPasswords.new ? "text" : "password"}
                            className="form-control border-start-0 ps-0"
                            placeholder="Enter new password"
                            {...register("newPassword", {
                                required: "New password is required",
                                minLength: {
                                    value: 8,
                                    message: "Minimum 8 characters required"
                                },
                                pattern: {
                                    value: /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/,
                                    message:
                                        "Must contain uppercase, number and symbol"
                                }
                            })}
                        />
                        <button
                            type="button"
                            className="btn btn-outline-secondary border-start-0"
                            onClick={() => togglePassword('new')}
                        >
                            {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.newPassword && (
                        <small className="text-danger">
                            {errors.newPassword.message}
                        </small>
                    )}
                </div>

                {/* Confirm Password */}
                <div className="col-md-6">
                    <label className="form-label mb-2">Confirm New Password</label>
                    <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                            <Lock size={16} />
                        </span>
                        <input
                            type={showPasswords.confirm ? "text" : "password"}
                            className="form-control border-start-0 ps-0"
                            placeholder="Confirm new password"
                            {...register("confirmPassword", {
                                required: "Please confirm your password",
                                validate: (value) =>
                                    value === newPassword ||
                                    "Passwords do not match"
                            })}
                        />
                        <button
                            type="button"
                            className="btn btn-outline-secondary border-start-0"
                            onClick={() => togglePassword('confirm')}
                        >
                            {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.confirmPassword && (
                        <small className="text-danger">
                            {errors.confirmPassword.message}
                        </small>
                    )}
                </div>

                {/* Submit */}


            </form>
        </motion.div>
    );
}

export default ChangePassword;