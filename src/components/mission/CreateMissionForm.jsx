

import {
    Form, SelectPicker, Uploader, CheckPicker
} from 'rsuite';
import PropTypes from "prop-types";
import { useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Trans } from "react-i18next";
import { useUserRoleList } from '../../app/customHooks/UseUserRoleList';
import { useProjectsList } from '../../app/customHooks/UseProjectsList';

import { useCreateMissionMutation } from '../../services/missions/missionService';
import { ToasterNotifications } from '../../utilities/ToasterNotifications';

function CreateMissionForm({ setCreateMission }) {

    const { userList } = useUserRoleList()
    const { projectList } = useProjectsList()
    const [createMission] = useCreateMissionMutation()
    const [missionLogo, setMissionLogo] = useState('images/HydroAviaMin.png')

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors },
        getValues
    } = useForm();

    const handleFormSubmit = async (formData) => {


        const filesData = await Promise.all(
            formData.missionFiles.map(async (file) => ({
                name: file.name,
                base64: await getBase64File(file.blobFile),
            }))
        );
        formData.missionFiles = filesData;
        console.log(formData.missionLogo)
        formData.ownerName= userList.find(e=>e._id==formData?.projectOwner).name
        formData.membersList =userList.filter(e=>formData.members.includes(e._id)).map(e=>e.name)
        formData.missionLogo = {
            name: formData.missionLogo.at(-1).name,
            base64: await getBase64File(formData.missionLogo.at(-1).blobFile),
        }

        createMission(formData).then(res => {
            console.log(res)

            if (res?.data?.status) {
                ToasterNotifications({
                    type: "success",
                    message: "Mission created successfully",
                    options: { position: "top-right", autoClose: 5000 },
                });
            } else {
                ToasterNotifications({
                    type: "error",
                    message: "Try again later!",
                    options: { position: "top-right", autoClose: 5000 },
                });
            }
             setCreateMission(false)
        })
            .catch(err => {
                console.log(err)
            })
    }


    const handleimagechange = useCallback(async (imgfile) => {
        setValue("userimage", imgfile[imgfile.length - 1]);

        const file = imgfile[imgfile.length - 1]?.blobFile;
        setMissionLogo("data:image/jpeg;base64," + (await getBase64File(file)));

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

        <div className='card shadow-sm border-0 p-4'>
            <Form fluid onSubmit={handleSubmit(handleFormSubmit)} >

                <div className='row mx-0 w-100'>
                    <div className="col-2 pt-3">
                        <div className="position-relative rounded-3 overflow-hidden" style={{ height: '110px' }}>
                            <img src={missionLogo} className="w-100 h-100 object-fit-cover" />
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
                                name="missionLogo"
                                refs={register("missionLogo", {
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
                                        inputProps={{
                                            webkitdirectory: 'true',
                                            directory: 'true'
                                        }}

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


                <div className="row mx-0 mt-2 w-100">
                    <div className='col-6'>

                        <Form.Group className="w-100">
                            <Form.Label>
                                <Trans i18nKey="projectOwner" defaults="Project Owner" />
                            </Form.Label>
                            <Controller
                                control={control}
                                name="projectOwner"
                                refs={register("projectOwner", {
                                    required: true,
                                })}
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <SelectPicker
                                        data={userList?.map(e => { return { label: e?.name, value: e?._id } })}
                                        className="w-100"
                                        cleanable={false}
                                        block

                                        onChange={onChange}
                                        placement="auto"
                                    />
                                )}
                            />
                        </Form.Group>
                        {errors?.projectOwner && (
                            <span className="text-danger text-capitalize">
                                <Trans i18nKey='pleaseSelectProjectOwner' defaults="Please Select Project Owner"></Trans>
                            </span>
                        )}
                    </div>

                    <div className="col-6">
                        <Form.Group className="w-100">
                            <Form.Label>
                                <Trans i18nKey="projectMember" defaults="Project Member" />
                            </Form.Label>
                            <Controller
                                control={control}
                                name="members"
                                refs={register("members", {
                                    required: true,
                                })}
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <CheckPicker
                                        data={userList?.map(e => { return { label: e?.name, value: e?._id } })}
                                        className="w-100"
                                        cleanable={false}
                                        block

                                        onChange={onChange}
                                        placement="auto"
                                    />
                                )}
                            />
                        </Form.Group>
                        {errors?.members && (
                            <span className="text-danger text-capitalize">
                                <Trans i18nKey='pleaseSelectProjectMember' defaults="Please Select Project Member"></Trans>
                            </span>
                        )}
                    </div>
                </div>

                <div className="row mx-0 mt-2 w-100">
                    <div className='col-12'>

                        <Form.Group className="w-100">
                            <Form.Label>
                                <Trans i18nKey="project" defaults="Project" />
                            </Form.Label>
                            <Controller
                                control={control}
                                name="projectID"
                                refs={register("projectID", {
                                    required: false,
                                })}
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <SelectPicker
                                        data={projectList?.length > 0 ? projectList?.map(e => { return { label: e?.projectName, value: e?._id } }) : []}
                                        className="w-100"
                                        cleanable={false}
                                        block

                                        onChange={onChange}
                                        placement="auto"
                                    />
                                )}
                            />
                        </Form.Group>
                        {errors?.projectID && (
                            <span className="text-danger text-capitalize">
                                <Trans i18nKey='pleaseSelectProject' defaults="Please Select project "></Trans>
                            </span>
                        )}
                    </div>

                </div>
                <div className="row mx-0 mt-2 w-100">
                    <div className='col-12'>
                        <label class="form-label">      <Trans i18nKey="description" defaults="Description" /></label>
                        <textarea class="form-control" rows="3" name={`description`}
                            {...register(`description`, {
                                required: false,
                            })}></textarea>
                    </div></div>
                <div className="row mx-0 mt-2 w-100">

                    <div className="col-12">
                        <Form.Group className="w-100">
                            <Form.Label>
                                <Trans i18nKey="missionFiles" defaults="Mission Files" />
                            </Form.Label>
                            <Controller
                                control={control}
                                name="missionFiles"
                                refs={register("missionFiles", {
                                    required: false,
                                    validate: {
                                        acceptedFormats: (files) => {
                                            if (files) {
                                                // return ["jpeg", "png", "gif", "jpg", "gif"].includes(
                                                //     files.name.split(".")[1].toString()
                                                // );
                                            }
                                        },
                                    },
                                })}
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <Uploader
                                        action=""
                                        draggable
                                        multiple
                                        autoUpload={false}
                                        accept=".jpeg,.jpg,.png,.gif"
                                        inputProps={{
                                            webkitdirectory: 'true',
                                            directory: 'true'
                                        }}
                                        // defaultFileList={defaultFiles}
                                        fileListVisible={true}
                                        // value={defaultFiles}
                                        onChange={onChange}


                                    >
                                        <div
                                            style={{
                                                height: 120,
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
                            {errors?.projectfiles && (
                                <span className="text-danger">
                                    Please upload jpeg,png,jpg,gif type of files
                                </span>
                            )}
                        </div>
                    </div>

                </div>
            </Form>


            <div className='row mx-0 my-2'>
                <div className='col-6'><button className='btn btn-secondary btn-sm shadow-sm' onClick={() => setCreateMission(false)} >   <Trans i18nKey="cancel" defaults="Cancel" /></button></div>
                <div className='col-6'>
                    <button
                        className='btn btn-primary btn-sm shadow-sm float-end' onClick={handleSubmit(handleFormSubmit)} >
                        <Trans i18nKey="create" defaults="Create" />
                    </button>

                </div>
            </div>

        </div>
    );
}

export default CreateMissionForm;


CreateMissionForm.propTypes = {
    setCreateMission: PropTypes.func,
};
