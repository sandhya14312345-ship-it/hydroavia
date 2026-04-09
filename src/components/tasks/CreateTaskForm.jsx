


import React, { useState } from 'react';
import { Trans } from 'react-i18next';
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
import { useUserRoleList } from '../../app/customHooks/UseUserRoleList';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faL, faMinusCircle, faPlusCircle, faX } from "@fortawesome/free-solid-svg-icons";
import { useProjectsList } from '../../app/customHooks/UseProjectsList';
import { useMissionsList } from '../../app/customHooks/UseMissionsList';
import { useCreateTaskMutation } from '../../services/tasks/taskService';
import { ToasterNotifications } from '../../utilities/ToasterNotifications';
import PropTypes from "prop-types";
const RecordAudio = React.lazy(() => import('./RecordAudio'));
import { isBefore, startOfDay } from 'date-fns'

export default function TaskFormPage({ closeTaskForm, attachmentsFiles = [] }) {

  const [createTask] = useCreateTaskMutation()

  const { userList } = useUserRoleList()
  const { projectList } = useProjectsList()
  const { missionList } = useMissionsList()
  const [attachmentTypeList, setattachmentTypeList] = useState(['image'])
  const [attachmentTypeListblob, setattachmentTypeListblob] = useState(attachmentsFiles)
  const priorityList = [
    {
      "label": "Normal",
      "value": "normal"
    },
    {
      "label": "Critical",
      "value": "critical"
    },
    {
      "label": "Low",
      "value": "low"
    },
    {
      "label": "Issuse",
      "value": "issuse"
    },
    {
      "label": "Medium",
      "value": "medium"
    }
  ]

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

  const onSubmit = (data) => {
    console.log('Create Task Payload:', data);
    setCreatTaskFlag(false);
    reset();
  };



  const handleFormSubmit = async (formData) => {
    console.log(formData)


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
        } else if (formData.attachments[i].attachmentType == "video") {
          formData.attachments[i]["name"] = `record_${new Date().getTime()}.mpv4`;
          formData.attachments[i]["base64"] = attachmentTypeListblob[i]
        }
      }
    }


    console.log(formData)

    createTask(formData)
      .then(res => {
        console.log(res)

        if (res?.data?.status) {
          ToasterNotifications({
            type: "success",
            message: "Task Created Successfully",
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
        // setView("LIST");
      })
  }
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


  console.log(attachmentTypeListblob)

  return (
    <div className=" card ">

      <span
        className={`IconArea actionIcon actionIcon-sm  m-2`}
        onClick={closeTaskForm}
      >

        <FontAwesomeIcon icon={faX} className="me-1" />
      </span>
      <div className="row">


        {/* LEFT FORM */}
        <div className="col-lg-12">
          {/* <Form fluid onSubmit={handleSubmit(handleFormSubmit)} ></Form> */}
          <Form fluid onSubmit={handleSubmit(handleFormSubmit)} >
            <div className="card-body">
              {/* <RecordView/> */}
              <div className="row  mx-0">
                <div className="col-12">
                  <Form.Label>
                    <Trans i18nKey="taskName" defaults="Task Name" />
                    <span className="text-danger">{'*'}</span>
                  </Form.Label>
                  <Form.Control
                    placeholder="Task Name"
                    className=""
                    type="text"
                    name="taskName"
                    {...register("taskName", {
                      required: true,
                      validate: {
                        emptyValue: (v) => {
                          return v.replace(/\s/g, "").length > 2;
                        },
                      },
                    })}

                  />
                  {errors?.taskName?.type === "required" && (
                    <span className="text-danger"><Trans i18nKey='pleaseEnterName' defaults="Please Enter Name"></Trans></span>
                  )}
                  {errors?.taskName?.type === "emptyValue" && (
                    <span className="text-danger">
                      <Trans i18nKey='nameShouldContainMin3Characters' defaults="Name Should Contain Min 3 Characters"></Trans>
                    </span>
                  )}
                </div>
              </div>


              <div className="row mx-0 mt-3">
                <div className="col-6">
                  <Form.Group controlId="project" className="w-100">
                    <Form.Label>
                      <Trans i18nKey="project" defaults="Project" />
                    </Form.Label>
                    <Controller
                      control={control}
                      name="project"
                      refs={register("project", {
                        required: true,
                      })}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <SelectPicker
                          data={projectList?.length > 0 ? projectList?.map(e => { return { label: e?.projectName, value: e?._id } }) : []}

                          className="w-100"
                          cleanable={false}
                          block
                          // defaultValue={pageuserdetails?.color}
                          // onSelect={handleColorchange}
                          onChange={onChange}
                          placement="auto"
                        />
                      )}
                    />
                  </Form.Group>
                  {errors?.project && (
                    <span className="text-danger text-capitalize">
                      <Trans i18nKey='pleaseSelectProject' defaults="Please Select Project"></Trans>
                    </span>
                  )}
                </div>

                <div className="col-6">

                  <Form.Group className="w-100">
                    <Form.Label>
                      <Trans i18nKey="mission" defaults="Mission" />
                    </Form.Label>
                    <Controller
                      control={control}
                      name="mission"
                      refs={register("mission", {
                        required: true,
                      })}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <SelectPicker
                          data={missionList?.length > 0 ? missionList?.map(e => { return { label: e?.name, value: e?._id } }) : []}
                          className="w-100"
                          cleanable={false}
                          block
                          // defaultValue={pageuserdetails?.color}
                          // onSelect={handleColorchange}
                          onChange={onChange}
                          placement="auto"
                        />
                      )}
                    />
                  </Form.Group>
                  {errors?.mission && (
                    <span className="text-danger text-capitalize">
                      <Trans i18nKey='pleaseSelectMission' defaults="Please Select Mission"></Trans>
                    </span>
                  )}
                </div>
              </div>
              <hr />
              <div class="row mx-0 mt-2 ">
                <div className="col-12 mx-0">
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
              <div class="mb-3 row mx-0  ">
                {attachments.map((date, index) => {
                  return (
                    <div
                      className="row mx-2 mt-2 border  d-flex align-items-center"
                      key={index}
                    >
                      <div className='col-10'></div>  <div className="col-2 p-2">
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
                              searchable={false}
                              size='xs'
                              onChange={(val) => {
                                setattachmentTypeList(prev => {
                                  prev[index] = val;
                                  return [...prev]
                                })
                                onChange(val)
                              }}
                              value={value}
                              cleanable={false}
                              className='float-end'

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
                                    console.log('hjkkhgj')
                                    if (!file) return;
                                    let files = file[file.length - 1]
                                    console.log(files)
                                    console.log('hjkkhgj')
                                    setValue(`attachments.${index}.attachmentFile`, file)
                                    if (files?.name) {
                                      if (acceptedFormatsList[getValues(`attachments.${index}.attachmentType`)]?.includes(
                                        files.name.split(".")[files.name.split(".").length - 1].toString())) {
                                        return true
                                      } else {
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
                        <div className='col-2'>

                          {
                            attachmentTypeList[index] == "image" && <div className="position-relative rounded-3 overflow-hidden" style={{ height: '140px' }}>
                              <img src={attachmentTypeListblob[index]} className="w-100 h-100 object-fit-cover" />
                              <div className="position-absolute inset-0 bg-dark opacity-25"></div>
                              <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center">
                                <span className="badge bg-white bg-opacity-10 text-white border border-white border-opacity-25 px-3 py-2 fw-bold">Enterprise View</span>
                              </div>
                            </div>
                          }
                          {
                            attachmentTypeList[index] == "video" && <video src={attachmentTypeListblob[index]} controls height={150} width="200">
                              Your browser does not support the video tag.
                            </video>
                          }
                        </div><div className='col-10'>
                          <Controller
                            control={control}
                            name={`attachments.${index}.attachmentFile`}

                            refs={register(`attachments.${index}.attachmentFile`, {
                              required: false,
                              validate: {
                                acceptedFormats: (file) => {
                                  if (!file) return;
                                  let files = file[file.length - 1]
                                  console.log(file)
                                  console.log(getValues(`attachments.${index}.attachmentType`))
                                  if (files?.name) {
                                    if (acceptedFormatsList[getValues(`attachments.${index}.attachmentType`)]?.includes(
                                      files.name.split(".")[files.name.split(".").length - 1].toString())) {
                                      return true
                                    } else {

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
              <hr />
              <div class="mb-3 row mx-0 mt-2">
                <div className='col-12'>
                  <label class="form-label">      <Trans i18nKey="description" defaults="Description" /></label>
                  <textarea class="form-control" rows="3" name={`description`}
                    {...register(`description`, {
                      required: false,
                    })}></textarea>
                </div></div>


              <div class="mb-3 row mx-0 mt-2">
                <div className='col-6'>
                  <Form.Group className="w-100">
                    <Form.Label>
                      <Trans i18nKey="startDate" defaults="Start Date" />
                    </Form.Label>
                    <Controller
                      control={control}
                      name="startDate"
                      refs={register("startDate", {
                        required: true,
                      })}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <DatePicker block placeholder="From" className="mb-2" onChange={onChange} shouldDisableDate={date => isBefore(date, startOfDay(new Date()))} />
                      )}
                    />
                  </Form.Group>
                  {errors?.startDate && (
                    <span className="text-danger text-capitalize">
                      <Trans i18nKey='pleaseSelectstartDate' defaults="Please Select Start Date"></Trans>
                    </span>
                  )}
                </div>
                <div className='col-6'>
                  <Form.Group className="w-100">
                    <Form.Label>
                      <Trans i18nKey="endDate" defaults="End Date" />
                    </Form.Label>
                    <Controller
                      control={control}
                      name="endDate"
                      refs={register("endDate", {
                        required: true,
                        validate: {
                          isLessThen: (date) => {
                            if (getValues('startDate')) {
                              return date >= getValues('startDate')
                            }
                            return true
                          }
                        }
                      })}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <DatePicker block placeholder="To" onChange={onChange} shouldDisableDate={date => isBefore(date, startOfDay(new Date()))} />
                      )}
                    />
                  </Form.Group>
                  {errors?.endDate?.type == "required" && (
                    <span className="text-danger text-capitalize">
                      <Trans i18nKey='pleaseSelectendDate' defaults="Please Select End Date"></Trans>
                    </span>
                  )}
                  {errors?.endDate?.type == "isLessThen" && (
                    <span className="text-danger text-capitalize">
                      <Trans i18nKey='EndDateMustBeGreaterThanStartDate' defaults="End Date must be greater than start date"></Trans>
                    </span>
                  )}
                </div>
              </div>

              <div className="row mx-0 mt-3">
                <div className='col-6'>

                  <Form.Group className="w-100">
                    <Form.Label>
                      <Trans i18nKey="assignedBy" defaults="Assigneed By" />
                    </Form.Label>
                    <Controller
                      control={control}
                      name="assignedBy"
                      refs={register("assignedBy", {
                        required: true,
                      })}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <SelectPicker
                          data={userList?.map(e => { return { label: e?.name, value: e?._id } })}
                          className="w-100"
                          cleanable={false}
                          block
                          // defaultValue={pageuserdetails?.color}
                          // onSelect={handleColorchange}
                          onChange={onChange}
                          placement="auto"
                        />
                      )}
                    />
                  </Form.Group>
                  {errors?.assignedBy && (
                    <span className="text-danger text-capitalize">
                      <Trans i18nKey='pleaseSelectassignedBy' defaults="Please Select Assigned By"></Trans>
                    </span>
                  )}
                </div>

                <div className="col-6">
                  <Form.Group controlId="assignedTo" className="w-100">
                    <Form.Label>
                      <Trans i18nKey="assignedTo" defaults="Assigned To" />
                    </Form.Label>
                    <Controller
                      control={control}
                      name="assignedTo"
                      refs={register("assignedTo", {
                        required: true,
                      })}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <CheckPicker
                          data={userList?.map(e => { return { label: e?.name, value: e?._id } })}
                          className="w-100"
                          cleanable={false}
                          block
                          // defaultValue={pageuserdetails?.color}
                          // onSelect={handleColorchange}
                          onChange={onChange}
                          placement="auto"
                        />
                      )}
                    />
                  </Form.Group>
                  {errors?.assignedTo && (
                    <span className="text-danger text-capitalize">
                      <Trans i18nKey='pleaseSelectassignedTo' defaults="Please Select Assigned To"></Trans>
                    </span>
                  )}
                </div>
              </div>


              <div className='row mt-2 mx-0'>  <div className="col-md-6">
                <label className="form-label">   <Trans i18nKey="location" defaults="Location" /> </label>
                <Input placeholder=" Site location..." />
              </div>
                <div className="col-6">
                  <Form.Group className="w-100">
                    <Form.Label>
                      <Trans i18nKey="priority" defaults="Priority" />
                    </Form.Label>
                    <Controller
                      control={control}
                      name="priority"
                      refs={register("priority", {
                        required: true,
                      })}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <SelectPicker
                          data={priorityList}
                          className="w-100"
                          cleanable={false}
                          block
                          // defaultValue={pageuserdetails?.color}
                          // onSelect={handleColorchange}
                          onChange={onChange}
                          placement="auto"
                        />
                      )}
                    />

                  </Form.Group>
                  {errors?.priority && (
                    <span className="text-danger text-capitalize">
                      <Trans i18nKey='pleaseSelectPriority' defaults="Please Select Priority"></Trans>
                    </span>
                  )}
                </div>

              </div>

            </div>
          </Form>
          <div className='row mx-0 my-2'>
            <div className='col-6'><button className='btn btn-secondary btn-sm shadow-sm' onClick={closeTaskForm}>Cancel</button></div>
            <div className='col-6'>
              <button
                className='btn btn-primary btn-sm shadow-sm float-end' onClick={handleSubmit(handleFormSubmit)} >
                <Trans i18nKey="create" defaults="Create" />
              </button>

            </div>
          </div>
        </div>


      </div>

      {/* INLINE CSS */}
      <style>{`
        .task-wrapper {
          background: #f6f8fb;
          max-height: 100vh;
          padding: 20px;
        }
        .form-card, .side-card {
          border-radius: 12px;
          border: none;
        }
        .form-label {
          font-weight: 600;
          font-size: 13px;
          color: #475569;
        }
        .ai-draft {
          font-weight: 600;
          color: #2563eb;
        }
        .editor-toolbar button {
          margin-right: 6px;
        }
        .section-title {
          font-weight: 700;
          margin-bottom: 12px;
        }
        .small-label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          margin-top: 10px;
          display: block;
        }
        .creator-box {
          display: flex;
          align-items: center;
          background: #f8fafc;
          padding: 10px;
          border-radius: 10px;
        }
        .muted {
          font-size: 12px;
          color: #94a3b8;
        }
      `}</style>
    </div>
  );
}

TaskFormPage.PropType = {
  closeTaskForm: PropTypes.func,
  attachmentsFiles: PropTypes.array,
}