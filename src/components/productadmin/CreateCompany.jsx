
import {
    Form, Steps
} from 'rsuite';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Trans } from "react-i18next";
import en from "react-phone-number-input/locale/en.json";
import {
    isValidPhoneNumber,
    parsePhoneNumber,
    getCountryCallingCode,
} from "react-phone-number-input";
import { ToasterNotifications } from '../../utilities/ToasterNotifications';
const RoleAccesBilities = React.lazy(() => import('../settings/roles/RoleAccesBilities'));
import { useGetcomapnyschemaQuery, useCreatecompanyMutation } from '../../services/company/company';
import { useUserDetails } from '../../app/customHooks/UseUserDetails';
import FullPageLoader from '../../FullPageLoader';
import { useSelector } from 'react-redux';
import { themeColor } from '../../app/reducers/themeSlice';
const CompanyThemeForm = React.lazy(() => import('./CompanyThemeForm'));
const CompanyInformation = React.lazy(() => import('./CompanyInformation'));
const CreateUseForm = React.lazy(() => import('./CreateUseForm'));

function CreateCompany({ setCreateCompany }) {

    const themecolor = useSelector(themeColor)
    const [createcompany] = useCreatecompanyMutation()
    const [defaultheme, setDefaultheme] = useState({
        themeColor: themecolor,
        landingPageImage: 'images/HydroAviaMin.png',
        favicon: 'images/HydroAviaMin.png'
    })
    const [comapnyLogo, setCompanyLogo] = useState('images/HydroAviaMin.png')
    const [comapnyImage, setCompanyImage] = useState('images/HydroAviaMin.png')
    const [userImage, setUserImage] = useState('images/HydroAviaMin.png')

    const [currentStep, setCurrentStep] = useState(0)
    const [loaddata, setloaddata] = useState(false);
    const [accessabilitySettings, setaccessabilitySettings] = useState(null);
    const userDoc = useRef({})

    const stepFields = {
        0: ["companyName", "companyurl", "comapnyemail", "comapnyLogo", "comapnyImage"],
        1: ['landingPageImage', 'favicon']
    };

    const { userDetails } = useUserDetails()
    const accessbilitiesRef = useRef(null);

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors },
        getValues,
        trigger,
    } = useForm();


    const {
        data: companydata,
        error: companyError,
        isLoading: companyLoad,
    } = useGetcomapnyschemaQuery(userDetails?.companyID, {
        skip: !userDetails?.companyID,
    });
    useEffect(() => {
        if (userDetails) {
            userDoc.current.country = userDetails?.companyCountry;
            userDoc.current.coutryCode = userDetails?.companyCountryCode
            userDoc.current.timeZone = userDetails?.companydefaultTimeZoneFullName
            userDoc.current.companyDefaultLanguageCode = userDetails?.companyDefaultLanguageCode;
        }

    }, [userDetails])

    useEffect(() => {
        if (companydata) {
            accessbilitiesRef.current = JSON.parse(
                JSON.stringify({
                    ...companydata?.data?.accessibilitySettings,

                })
            );
            setaccessabilitySettings(accessbilitiesRef.current);
            setloaddata(true)
        }
    }, [companydata, companyError, companyLoad]);


    useEffect(() => {
        if (userDetails) {
            setValue("compnaytimezone", userDetails?.calendarSettings?.timeZoneFullName)
            setValue("companydateformat", userDetails?.companydefaultDateFormat)
            setValue("companycountry", userDetails?.companyCountry)
            setValue("userColor", "#922B21")
            setValue("themeColor", themecolor)
            setValue("usertimezone", userDetails?.calendarSettings?.timeZoneFullName)
            setValue("companyType", "Constrtruction")
            console.log(getValues())
        }
    }, [userDetails])

    const handleFormSubmit = async (formData) => {


        console.log(formData)
        console.log(accessbilitiesRef)
        formData["accessibilitySettings"] = accessbilitiesRef.current
        if (formData?.landingPageImage) {
            formData["landingPageImageName"] = formData.landingPageImage.at(-1).name;
            formData["landingPageImageBase64"] = defaultheme.landingPageImage
        }
        if (formData?.favicon) {
            formData["faviconName"] = formData.favicon.at(-1).name;
            formData["faviconBase64"] = defaultheme.favicon
        }

        if (formData['usermobileno']) {

            let mobilenumber = parsePhoneNumber(String(formData.usermobileno));

            formData["usercountry"] = mobilenumber?.country;
            formData["usercountryCode"] = en[mobilenumber?.country];
            formData["userinternationalPhoneCode"] = mobilenumber?.nationalNumber;
            formData["userphone"] = mobilenumber?.nationalNumber

        } else {
            formData['usermobileno'] = "";
            formData["usercountry"] = userDoc.current?.country;
            formData["usercountryCode"] = userDoc.current?.coutryCode;
            formData["userinternationalPhoneCode"] = getCountryCallingCode(userDoc.current?.coutryCode);;
            formData["userphone"] = ""
        }


        formData["compnaycountryCode"] = Object.entries(en).find(
            ([code, name]) => name.toLowerCase() === formData?.companycountry?.toLowerCase()
        )[0];
        console.log(formData?.companycountry)

        console.log(en)
        console.log(formData["compnaycountryCode"])
        if (formData['companymobileno']) {

            let mobilenumber = parsePhoneNumber(String(insetuserdetails.companymobileno));

            formData["companyinternationalPhoneCode"] = mobilenumber?.nationalNumber;
            formData["companyphone"] = mobilenumber?.nationalNumber

        } else {
            formData['companymobileno'] = "";
            formData["companyinternationalPhoneCode"] = getCountryCallingCode(formData?.compnaycountryCode);
            formData["companyphone"] = ""
        }

        if (formData?.comapnyImage) {
            formData["comapnyImage"] = formData.comapnyImage.at(-1).name;
            formData["comapnyImageBase64"] = comapnyImage

        }

        if (formData?.comapnyLogo) {
            formData["comapnyLogoBase64"] = comapnyLogo;
            formData["comapnyLogo"] = formData.comapnyLogo.at(-1).name;
        }


        delete formData.landingPageImage;
        delete formData.favicon;

        createcompany(formData).then(res => {
            console.log(res)

            if (res?.data?.status) {
                ToasterNotifications({
                    type: "success",
                    message: "Company created successfully",
                    options: { position: "top-right", autoClose: 5000 },
                });
            } else {
                ToasterNotifications({
                    type: "error",
                    message: "Try again later!",
                    options: { position: "top-right", autoClose: 5000 },
                });
            }
            setCreateCompany(false)
        })
            .catch(err => {
                console.log(err)
            })
    }


    const handleimagechange = useCallback(async (name, imgfile) => {
        setValue(name, imgfile[imgfile.length - 1]);

        const file = imgfile[imgfile.length - 1]?.blobFile;
        const imgblob = (await getBase64File(file));
        if (name == "comapnyLogo") {
            setCompanyLogo("data:image/jpeg;base64," + imgblob);
        } else if (name == "comapnyImage") {
            setCompanyImage("data:image/jpeg;base64," + imgblob);
        } else if (name == "userimage") {
            setUserImage("data:image/jpeg;base64," + imgblob);
        } else {
            setDefaultheme(prev => ({ ...prev, [name]: "data:image/jpeg;base64," + imgblob }));
        }

    }, []);

    function getBase64File(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(";base64,").pop());
            reader.onerror = (error) => reject(error);
        });
    }

    const handleNext = async () => {
        const isValid = await trigger(stepFields[currentStep]);

        if (isValid) {
            setCurrentStep(prev => prev + 1)
        }
    };
    const handlePrev = () => setCurrentStep(prev => prev - 1)

    const getcheangedvalue = (val) => {
        console.log(val)
        setaccessabilitySettings(val.current);
    };

    if (!userDetails) return null;
    console.log(errors)
    console.log(accessabilitySettings)
    return (

        <>

            <Steps current={currentStep} className='p-3'>
                <Steps.Item title="company" />
                <Steps.Item title="Theme" />
                <Steps.Item title="Accessibility" />
                <Steps.Item title="User" />

            </Steps>

            <Form fluid onSubmit={handleSubmit(handleFormSubmit)} >

                {currentStep == 0 &&
                    <React.Suspense fallback={<FullPageLoader />}> <CompanyInformation comapnyLogo={comapnyLogo} comapnyImage={comapnyImage} Controller={Controller} control={control} register={register} errors={errors} userDetails={userDetails} handleimagechange={handleimagechange} /></React.Suspense>
                }
                {currentStep == 1 &&
                    <React.Suspense fallback={<FullPageLoader />}> <CompanyThemeForm Controller={Controller} control={control} register={register} errors={errors}
                        userDocument={userDoc.current} setValue={setValue} userImage={userImage} handleimagechange={handleimagechange}
                        userDetails={userDetails} defaultheme={defaultheme} /></React.Suspense>
                }

                {currentStep == 2 && accessbilitiesRef.current && loaddata && (
                    <div className="mx-3 w-100 p-3">
                        <RoleAccesBilities
                            accessbilities={JSON.parse(
                                JSON.stringify(accessbilitiesRef.current)
                            )}
                            accessbilitiesRef={accessbilitiesRef}
                            type={"createrole"}
                            changecheckbox={getcheangedvalue}
                            companyAcess={companydata?.result?.accessabilitySettings}
                        />
                    </div>
                )}

                {currentStep == 3 && <React.Suspense fallback={<FullPageLoader />}><CreateUseForm Controller={Controller} control={control} register={register} errors={errors}
                    userDocument={userDoc.current} setValue={setValue} userImage={userImage} handleimagechange={handleimagechange}
                    userDetails={userDetails}
                /></React.Suspense>}

            </Form>


            <div className='row mx-0 my-2'>
                <div className='col-6'>
                    {currentStep == 0 ?
                        <button className='btn btn-secondary btn-sm shadow-sm' onClick={() => setCreateCompany(false)} >   <Trans i18nKey="cancel" defaults="Cancel" /></button>
                        :
                        <button className='btn btn-primary btn-sm shadow-sm' onClick={handlePrev} >   <Trans i18nKey="prev" defaults="Prev" /></button>
                    }

                </div>
                <div className='col-6'>

                    {currentStep != 3 ? <button
                        className='btn btn-primary btn-sm shadow-sm float-end' onClick={handleNext} >
                        <Trans i18nKey="next" defaults="Next" />
                    </button>
                        :
                        <button className='btn btn-primary btn-sm shadow-sm float-end' onClick={handleSubmit(handleFormSubmit)} >
                            <Trans i18nKey="create" defaults="Create" />
                        </button>
                    }

                </div>
            </div>

        </>
    );
}

export default CreateCompany;
