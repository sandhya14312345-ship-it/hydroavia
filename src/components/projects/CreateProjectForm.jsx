import React, { useState } from 'react';
import {
    Container,
    Content,
    Steps,
    Form,
    Button,
    SelectPicker,
    Panel, Uploader
} from 'rsuite';
import { useForm, Controller } from 'react-hook-form';
import { useCreateprojectMutation } from "../../services/layer/LayerService"

const projectTypes = [
    { label: 'Agriculture', value: 'agriculture' },
    { label: 'Survey', value: 'survey' },
    { label: 'Inspection', value: 'inspection' }
];

const missionFiles = [
    { label: 'Mission A', value: 'mission-a' },
    { label: 'Mission B', value: 'mission-b' }
];


function getBase64File(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(";base64,").pop());
        reader.onerror = (error) => reject(error);
    });
}

export default function AddNewProject() {
    const [step, setStep] = useState(0);
    const [defaultFiles, setdefaultFiles] = useState([])
    const [imageFiles, setImageFiles] = useState([])
    const [createproject] = useCreateprojectMutation()
    const {
        register,
        control,
        handleSubmit,
        trigger,
        watch,
        formState: { errors },
        getValues
    } = useForm();

    const next = async () => {
        if (step == 0) {
            const fields = ['name', 'type', 'misssionfiles'];
            const valid = await trigger(fields);
            if (valid) setStep(1);
        } else {
            setStep(2)
        }
    };

    const prev = () => setStep(prev => prev - 1);

    const onSubmit = (formData) => {
        console.log("submit")
        console.log(defaultFiles.length)
        console.log('FINAL DATA:', formData);
        console.log(imageFiles)
        formData["images"] = imageFiles
        createproject(formData)


    };
    const handlefileupload = (files) => {
        console.log(files)
        let imglist = [];
        console.log(Array.isArray(files))
        files?.forEach(async e => {
            imglist.push({ name: e.name, base64: await getBase64File(e.blobFile) })
        })
        setImageFiles(imglist)
        setdefaultFiles(files)

    };

    return (
        <Panel bordered>
            <Container style={{ maxWidth: 600, margin: '40px auto' }}>
                <Content>

                    {/* STEPS */}
                    <Steps current={step} style={{ marginBottom: 30 }}>
                        <Steps.Item title="Project details" />
                        <Steps.Item title="Choose file" />
                        <Steps.Item title="Create" />
                    </Steps>


                    <Form fluid onSubmit={handleSubmit(onSubmit)}>

                        {/* STEP 1 – PROJECT DETAILS */}
                        {step === 0 && (
                            <>
                                <div className="col-12 pt-3">
                                    <Form.Label>
                                        Name
                                        <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Form.Control
                                        placeholder="Name"

                                        type="text"
                                        {...register("name", {
                                            required: true,
                                            validate: {
                                                emptyValue: (v) => {
                                                    return v.replace(/\s/g, "").length != 0;
                                                },
                                            },
                                        })}
                                    />
                                    {errors.name?.type === "required" && (
                                        <span className="text-danger">
                                            Please Enter Name
                                        </span>
                                    )}
                                    {errors.name?.type === "emptyValue" && (
                                        <span className="text-danger">
                                            Please Enter Name
                                        </span>
                                    )}
                                </div>


                                <div className="col-12 pt-3">
                                    <Form.Label>
                                        Type <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Controller
                                        control={control}
                                        name="type"
                                        refs={register("type", { required: true })}
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <SelectPicker
                                                data={projectTypes}
                                                className="w-100"
                                                cleanable={false}
                                                placement="auto"
                                                block
                                                value={value}
                                                onChange={onChange}
                                            />
                                        )}
                                    />
                                    {errors.type?.type === "required" && (
                                        <span className="text-danger">
                                            Please select project type
                                        </span>
                                    )}
                                </div>

                                <div className="col-12 pt-3">
                                    <Form.Label>
                                        Description
                                    </Form.Label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        {...register("description")}
                                        placeholder="Enter description..."
                                    ></textarea>
                                </div>


                                <div className="col-12 pt-3">
                                    <Form.Label>
                                        Associate project with mission <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Controller
                                        control={control}
                                        name="misssionfiles"
                                        refs={register("misssionfiles", { required: true })}
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <SelectPicker
                                                data={missionFiles}
                                                className="w-100"
                                                cleanable={false}
                                                placement="auto"
                                                block
                                                onChange={onChange}
                                                value={value}
                                            />
                                        )}
                                    />
                                    {errors.misssionfiles?.type === "required" && (
                                        <span className="text-danger">
                                            Please select mission files
                                        </span>
                                    )}
                                </div>

                            </>
                        )}

                        {/* STEP 2 – PREVIEW */}
                        {step === 1 && (
                            <Panel className='row w-100'>


                                <div className="col-12">
                                    <Controller
                                        control={control}
                                        name="projectfiles"
                                        refs={register("projectfiles", {
                                            required: false,
                                            validate: {
                                                acceptedFormats: (files) => {
                                                    if (files) {
                                                        return ["jpeg", "png", "gif", "jpg", "gif"].includes(
                                                            files.name.split(".")[1].toString()
                                                        );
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
                                                inputProps={{
                                                    webkitdirectory: 'true',
                                                    directory: 'true'
                                                }}
                                                defaultFileList={defaultFiles}
                                                fileListVisible={true}
                                                value={defaultFiles}
                                                onChange={handlefileupload}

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

                                    <div className="d-flex justify-content-center">
                                        {errors?.projectfiles && (
                                            <span className="text-danger">
                                                Please upload jpeg,png,jpg,gif type of files
                                            </span>
                                        )}
                                    </div>
                                </div>

                            </Panel>
                        )}

                        {
                            step === 2 && (<>
                                <div> <b>Name:</b> {getValues("name")}</div>
                                <div> <b>Type:</b> {getValues("type")}</div>
                                <div><b> Description:</b> {getValues("description")}</div>
                                <div><b> Associate project with mission:</b> {getValues("misssionfiles")}</div>

                            </>)
                        }

                        {/* BUTTONS */}
                        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
                            {step > 0 && (
                                <Button appearance="ghost" onClick={prev}>
                                    Back
                                </Button>
                            )}

                            {[0, 1].includes(step) ? (
                                <Button appearance="primary" onClick={next}>
                                    Continue
                                </Button>
                            ) : (
                                <Button appearance="primary" type="submit">
                                    Create
                                </Button>
                            )}
                        </div>
                    </Form>

                </Content>
            </Container>
        </Panel>
    );
}
