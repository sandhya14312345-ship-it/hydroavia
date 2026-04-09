import React, { useState, useRef } from 'react';
const TaskListTable = React.lazy(() => import('./TaskListTable'));
import { Trans } from 'react-i18next';
import { useAttachIssuseToTaskMutation } from '../../services/tasks/taskService';
import PropTypes from "prop-types";
import Form from "react-bootstrap/Form";
import {
    Input,
    SelectPicker,
    DatePicker,
    InputGroup,
    Button,
    Avatar, CheckPicker, Uploader
} from 'rsuite';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faL, faMinusCircle, faPlusCircle, faX } from "@fortawesome/free-solid-svg-icons";
import { ToasterNotifications } from '../../utilities/ToasterNotifications';

import RecordAudio from './RecordAudio';

function AttachImageTask({handleClose, attachmentsFiles }) {
    const [attachIssuseToTask] = useAttachIssuseToTaskMutation()
    const [attachmentTypeList, setattachmentTypeList] = useState(['image'])
    const [attachmentTypeListblob, setattachmentTypeListblob] = useState(attachmentsFiles)
    const [selectedTaskIDs, setSelectedTaskIDs] = useState(new Set())
    const descriptionRef = useRef()
    const acceptedFormatsList = {
        image: ['jpeg', 'jpg', 'png'],
        video: ['mp4', 'mov', 'avi'],
        audio: ['mp3', 'wav', 'aac']
    }

    const {
        register,
        handleSubmit,
        control,
        getValues,
        formState: { errors },
        setValue,
        clearErrors,
        setError,
    } = useForm({
        defaultValues: {
            attachments: [{ attachmentType: "image", description: "", file: "", uploadAudio: "" }],

        },
    });


    const {
        fields: attachments,
        append: attachmentsAppend,
        remove: attachmentsRemove,
    } = useFieldArray({ control, name: "attachments" });
    function getBase64File(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(";base64,").pop());
            reader.onerror = (error) => reject(error);
        });
    }
    console.log(errors)

    const handleFileUpload = async (index, file) => {
        const selectedFile = file[file.length - 1]?.blobFile;

        const base64 = await getBase64File(selectedFile);

        const blob = `data:${selectedFile.type};base64,${base64}`;

        setattachmentTypeListblob(prev => {
            const updated = [...prev];
            updated[index] = blob;
            return updated;
        });
    };

    const handleFormSubmit = async (formData) => {
        console.log(formData)

        formData['taskID'] = Array.from(selectedTaskIDs)
        if (formData?.attachments?.length > 0) {
            for (let i in formData?.attachments) {

                formData.attachments[i] = {
                    description: formData.attachments[i]?.description,
                    attachmentType: formData.attachments[i]?.attachmentType,
                }
                if (formData.attachments[i].attachmentFile) {
                    formData.attachments[i]["attachmentFile"] = formData.attachments[i].attachmentFile[formData.attachments[i].attachmentFile.length - 1];
                    formData.attachments[i]["name"] = formData.attachments[i]?.attachmentBase64 ? `record_${new Date().getTime()}.wav` : formData.attachments[i].attachmentFile[formData.attachments[i].attachmentFile.length - 1]?.name;
                    formData.attachments[i]["base64"] = formData.attachments[i]?.attachmentBase64 ? formData.attachments[i]?.attachmentBase64 : await getBase64File(formData.attachments[i].attachmentFile[formData.attachments[i].attachmentFile.length - 1]?.blobFile)
                } else if (formData.attachments[i].attachmentType == "image") {
                    formData.attachments[i]["name"] = `record_${new Date().getTime()}.png`;
                    formData.attachments[i]["base64"] = attachmentsFiles[i]
                }
            }
        }


        console.log(formData)

        attachIssuseToTask(formData)
            .then(res => {
                console.log(res)

                if (res?.data?.status) {
                    ToasterNotifications({
                        type: "success",
                        message: "Task attached successfully",
                        options: { position: "top-right", autoClose: 5000 },
                    });
                } else {
                    ToasterNotifications({
                        type: "error",
                        message: "Try again later!",
                        options: { position: "top-right", autoClose: 5000 },
                    });
                }
                // setTimeout(() => { setView("LIST") }, 1000)
            })
            .catch(err => {
                console.log(err)
                // setView("LIST");
            })
    }
 
    return (
        <>
            <React.Suspense fallback={'loading...'}><TaskListTable activeTab={"All"} setSelectedTaskIDs={setSelectedTaskIDs} /></React.Suspense>
            <Form fluid onSubmit={handleSubmit(handleFormSubmit)} >
                <div class="mb-3 row mx-0 my-2 p-2">
                    <div className="col-12 pt-3 mx-0">
                        <Trans i18nKey="attachment" defaults="Attachment" />
                        <span
                            className={`IconArea actionIcon actionIcon-sm d-inline `}
                            onClick={() => {
                                setattachmentTypeList(prev => [...prev, 'image'])
                                attachmentsAppend();
                                setValue(`attachments.${attachments.length}.attachmentType`, "image");
                            }}><FontAwesomeIcon
                                icon={faPlusCircle}
                                className="me-1 text-secondary"

                            /></span>
                    </div>
                </div>
                <div class="mb-3 row mx-0 my-2 p-2">
                    {attachments.map((date, index) => {
                        return (
                            <div
                                className="row mx-2 mt-2 border  d-flex align-items-center"
                                key={index}
                            >
                                <div className='col-8'></div>  <div className="col-2 float-end">
                                    {/* <Form.Label>
                          {" "}
                          <Trans i18nKey="attachmentType" defaults="Attachment Type" />
                        </Form.Label> */}
                                    <Controller
                                        control={control}
                                        name={`attachments.${index}.attachmentType`}
                                        refs={register(`attachments.${index}.attachmentType`, {
                                            required: false,
                                        })}
                                        render={({ field: { onChange, onBlur, value } }) =>
                                            <SelectPicker
                                                data={[

                                                    { label: 'Image', value: 'image' },
                                                    { label: 'Video', value: 'video' },
                                                    { label: 'Audio', value: 'audio' }
                                                ]}
                                                defaultValue="image"

                                                size='sm'
                                                onChange={(val) => {
                                                    setattachmentTypeList(prev => {
                                                        prev[index] = val;
                                                        return [...prev]
                                                    })
                                                    onChange(val)
                                                }}
                                                value={value}
                                                cleanable={false}

                                            />
                                        }
                                    />
                                    {errors && errors?.attachments && errors?.attachments[index] && (
                                        <>
                                            <p className="text-danger">
                                                {errors?.attachments[index]?.attachmentType?.message}
                                            </p>
                                        </>
                                    )}
                                </div>


                                {attachmentTypeList[index] == "audio" ? <div className="col-12">
                                    <Form.Label>
                                        {" "}
                                        {/* <Trans i18nKey="endDate" defaults="End Date" /> */}
                                    </Form.Label>
                                    <div className='row'>
                                        <div className={`col-6 `} id={`recorder_${index}`} >
                                            <Controller
                                                control={control}
                                                name={`attachments.${index}.attachmentFile`}

                                                refs={register(`attachments.${index}.attachmentFile`, {
                                                    required: false,
                                                    validate: {
                                                        acceptedFormats: (file) => {
                                                            if (!file) return;
                                                            let files = file[file.length - 1]
                                                            console.log(getValues(`attachments.${index}.attachmentType`))
                                                            if (files?.name) {
                                                                if (acceptedFormatsList[getValues(`attachments.${index}.attachmentType`)]?.includes(
                                                                    files.name.split(".")[files.name.split(".").length - 1].toString())) {
                                                                    return true
                                                                } else {
                                                                    setError(`attachments.${index}.attachmentFile`, {
                                                                        type: "manual",
                                                                        message: "End Time Must Be Greater Then Start Time",
                                                                    });
                                                                    return false
                                                                }

                                                            }
                                                        },
                                                    },
                                                })}


                                                render={({ field: { onChange, onBlur, value } }) =>
                                                    <RecordAudio onChange={onChange} value={value} index={index} setValue={setValue} />
                                                }
                                            />
                                        </div>
                                        <div className={`col-6 uploader_${index}`} id={`uploader_${index}`}>
                                            <Controller
                                                control={control}
                                                name={`attachments.${index}.attachmentFile`}

                                                refs={register(`attachments.${index}.attachmentFile`, {
                                                    required: false,
                                                    validate: {
                                                        acceptedFormats: (file) => {
                                                            if (!file) return;
                                                            let files = file[file.length - 1]
                                                            console.log(getValues(`attachments.${index}.attachmentType`))
                                                            if (files?.name) {
                                                                if (acceptedFormatsList[getValues(`attachments.${index}.attachmentType`)]?.includes(
                                                                    files.name.split(".")[files.name.split(".").length - 1].toString())) {
                                                                    return true
                                                                } else {
                                                                    setError(`attachments.${index}.attachmentFile`, {
                                                                        type: "manual",
                                                                        message: "End Time Must Be Greater Then Start Time",
                                                                    });
                                                                    return false
                                                                }

                                                            }
                                                        },
                                                    },
                                                })}


                                                render={({ field: { onChange, onBlur, value } }) =>
                                                    <Uploader
                                                        action=""
                                                        draggable
                                                        autoUpload={false}
                                                        fileListVisible={false}
                                                        multiple={true}
                                                        onChange={onChange}

                                                    >
                                                        <div
                                                            style={{
                                                                height: 145,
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

                                                }
                                            /></div>
                                    </div>

                                    {errors && errors?.attachments && errors?.attachments[index]?.attachmentFile?.type == "acceptedFormats" && (
                                        <>
                                            <p className="text-danger">
                                                {`Please upload ${acceptedFormatsList[getValues(`attachments.${index}.attachmentType`)]} type of files`}
                                            </p>
                                        </>
                                    )}
                                </div> : <div className='row'>
                                    <div className='col-4'>

                                        {
                                            attachmentTypeList[index] == "image" && <img src={attachmentTypeListblob[index]} height={150} width={150} />
                                        }
                                        {
                                            attachmentTypeList[index] == "video" && <video src={attachmentTypeListblob[index]} controls height={150} width="200">
                                                Your browser does not support the video tag.
                                            </video>
                                        }
                                    </div><div className='col-8'>
                                        <Controller
                                            control={control}
                                            name={`attachments.${index}.attachmentFile`}

                                            refs={register(`attachments.${index}.attachmentFile`, {
                                                required: false,
                                                validate: {
                                                    acceptedFormats: (file) => {
                                                        if (!file) return;
                                                        let files = file[file.length - 1]
                                                        console.log(getValues(`attachments.${index}.attachmentType`))
                                                        if (files?.name) {
                                                            if (acceptedFormatsList[getValues(`attachments.${index}.attachmentType`)]?.includes(
                                                                files.name.split(".")[files.name.split(".").length - 1].toString())) {
                                                                return true
                                                            } else {
                                                                setError(`attachments.${index}.attachmentFile`, {
                                                                    type: "manual",
                                                                    message: "End Time Must Be Greater Then Start Time",
                                                                });
                                                                return false
                                                            }

                                                        }
                                                    },
                                                },
                                            })}


                                            render={({ field: { onChange, onBlur, value } }) =>
                                                <Uploader
                                                    action=""
                                                    draggable
                                                    autoUpload={false}
                                                    fileListVisible={false}
                                                    multiple={true}
                                                    onChange={(val) => {
                                                        handleFileUpload(index, val);
                                                        onChange(val)
                                                    }
                                                    }
                                                >
                                                    <div
                                                        style={{
                                                            height: 145,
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

                                            }
                                        /></div>


                                    {errors && errors?.attachments && errors?.attachments[index]?.attachmentFile?.type == "acceptedFormats" && (
                                        <>
                                            <p className="text-danger">
                                                {`Please upload ${acceptedFormatsList[getValues(`attachments.${index}.attachmentType`)]} type of files`}
                                            </p>
                                        </>
                                    )}
                                </div>}
                                <div className='col-12'>
                                    <label for="exampleFormControlTextarea1" class="form-label">                      <Trans i18nKey="description" defaults="Description" /></label>
                                    <textarea class="form-control" id="exampleFormControlTextarea1" rows="3" name={`attachments.${index}.description`}
                                        {...register(`attachments.${index}.description`, {
                                            required: false,
                                        })}></textarea>
                                </div>
                                <div className="col-12  d-flex align-items-center justify-content-center mt-2">
                                    <span
                                        className={`IconArea actionIcon actionIcon-sm `}
                                        onClick={() => {
                                            setattachmentTypeList(prev => prev.filter((_, i) => i != index))
                                            attachmentsRemove(index);
                                        }}><FontAwesomeIcon
                                            icon={faMinusCircle}
                                            className="me-1 text-secondary"

                                        /></span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Form>
            <div className='row mx-0 my-2'>
                <div className='col-6'><button className='btn btn-secondary btn-sm shadow-sm' onClick={handleClose}>Cancel</button></div>
                <div className='col-6'>
                    <button
                        className='btn btn-primary btn-sm shadow-sm float-end' onClick={handleSubmit(handleFormSubmit)} disabled={selectedTaskIDs.size==0}>
                        <Trans i18nKey="save" defaults="Save" />
                    </button>

                </div>
            </div>

        </>
    );
}

export default AttachImageTask;


AttachImageTask.propTypes = {
    attachmentsFiles: PropTypes.array,
    handleClose:PropTypes.func,
};