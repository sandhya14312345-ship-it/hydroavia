import React from 'react';
import {
    Plane,
    Globe,
    MapPin,
    Clock,
    Settings,
    Users,
    Target,
    CheckCircle2,
    Calendar,
    ExternalLink,
    ChevronRight,
    Shield,
    Briefcase,
    Flag,
    Languages,
    Coins, Building2, Layers
} from 'lucide-react';
import { motion } from 'motion/react';
import { useParams } from 'react-router-dom';
import { useUserDetails } from '../../../app/customHooks/UseUserDetails';
import { useGetcomapnydetailsQuery } from '../../../services/company/company';
import { useEffect, useState } from 'react';
import CompanyInfoEdit from '../../../components/company/CompanyInfoEdit';



export default function CompanyInformation() {

    const [companyProfile, setCompanyProfile] = useState({})
    const [editCompany,setEditCompany]=useState(false)

    const { companyID } = useParams()
    const { userDetails } = useUserDetails()
    const { data } = useGetcomapnydetailsQuery(companyID ?? userDetails?.companyID)
    useEffect(() => {
        if (data?.status) {
            setCompanyProfile({ ...data?.data?.companyProfile })
        }
    }, [data?.data?.companyProfile?.theme])

    return (
        <>
        {!editCompany ?<div className="container-fluid p-0 ">

            {/* Header */}
            <div className="pt-4 bg-white d-flex justify-content-between align-items-center broder-0">
                <div className="d-flex align-items-center gap-2">
                    <Building2 size={20} />
                    <h5 className="mb-0 fw-semibold">Company Information</h5>
                </div>

                <button className="btn btn-primary btn-sm" onClick={()=>setEditCompany(true)}>
                    Edit
                </button>
            </div>
            <div className="row g-0 ">
                {/* Left Side: Brand & Hero (Fixed) */}


                {/* Right Side: Details (Scrollable) */}
                <div className="col-lg-12 h-100 overflow-auto ">
                    {/* Mobile Header */}
                    <div className="d-lg-none bg-white p-4  shadow-sm border-0">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-primary p-2 rounded-3 text-white">
                                <Plane size={24} />
                            </div>
                            <h1 className="h5 fw-bold mb-0">{companyProfile?.companyName}</h1>
                        </div>
                    </div>

                    <div className="p-4 p-lg-5">
                        <div className="container-fluid">
                            {/* Top Stats Row */}
                            <div className="row g-4 mb-5">

                                <div className="col-6 col-md-6">
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 1 * 0.1 }}
                                        className="text-center p-3 bg-white  shadow-sm border-0"
                                    >
                                        <p className="fw-bold mb-0">Company</p>
                                        <div className="position-relative rounded-3 overflow-hidden" style={{ height: '110px' }}>
                                            <img src={companyProfile?.companyLogo} className="w-100 h-100 object-fit-cover" />
                                            <div className="position-absolute inset-0 bg-dark opacity-25"></div>
                                            <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center">
                                                <span className="badge bg-white bg-opacity-10 text-white border border-white border-opacity-25 px-3 py-2 fw-bold">Enterprise View</span>
                                            </div>
                                        </div>

                                    </motion.div>
                                </div>
                                <div className="col-6 col-md-6">
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 1 * 0.1 }}
                                        className="text-center p-3 bg-white rounded-4 shadow-sm border"
                                    >
                                        <p className="fw-bold mb-0">Company</p>
                                        <div className="position-relative rounded-3 overflow-hidden" style={{ height: '110px' }}>
                                            <img src={companyProfile?.companyLogo} className="w-100 h-100 object-fit-cover" />
                                            <div className="position-absolute inset-0 bg-dark opacity-25"></div>
                                            <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center">
                                                <span className="badge bg-white bg-opacity-10 text-white border border-white border-opacity-25 px-3 py-2 fw-bold">Enterprise View</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                </div>

                            </div>

                            {/* Main Info Sections */}
                            <div className="row g-4">
                                <div className="col-12">
                                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                                        <div className="card-header bg-white border-bottom p-4 d-flex align-items-center justify-content-between">
                                            <div className="d-flex align-items-center gap-2">
                                                <Settings className="text-primary" size={20} />
                                                <h3 className="h6 fw-bold mb-0">General Configuration</h3>
                                            </div>

                                        </div>
                                        <div className="card-body p-4">
                                            <div className="row g-4">
                                                <div className="col-md-6">
                                                    <InfoBlock label="Company URL" value={companyProfile?.companyURL} icon={ExternalLink} isLink />
                                                </div>
                                                <div className="col-md-6">
                                                    <InfoBlock label="Product Domain" value={companyProfile?.productSettings?.productDomain} icon={Globe} isLink />
                                                </div>
                                                <div className="col-md-6">
                                                    <InfoBlock label="Continent" value={companyProfile?.continent} icon={Globe} />
                                                </div>
                                                <div className="col-md-6">
                                                    <InfoBlock label="Country" value={`${companyProfile?.country} (${companyProfile?.countryCode})`} icon={MapPin} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="card border-0 shadow-sm rounded-4 h-100">
                                        <div className="card-header bg-white border-bottom p-4">
                                            <div className="d-flex align-items-center gap-2">
                                                <Clock className="text-primary" size={20} />
                                                <h3 className="h6 fw-bold mb-0">Regional Settings</h3>
                                            </div>
                                        </div>
                                        <div className="card-body p-4">
                                            <div className="d-flex flex-column gap-4">
                                                <InfoBlock label="Time Zone" value={companyProfile?.defaultTimeZoneFullName} subValue={companyProfile?.defaultTimeZoneName} icon={Clock} />
                                                <InfoBlock label="Date Format" value={companyProfile?.defaultDateFormat} icon={Calendar} />
                                                <InfoBlock label="Time Format" value={companyProfile?.defaultTimeFormat} icon={Clock} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="card border-0 shadow-sm rounded-4 h-100">
                                        <div className="card-header bg-white border-bottom p-4">
                                            <div className="d-flex align-items-center gap-2">
                                                <Globe className="text-primary" size={20} />
                                                <h3 className="h6 fw-bold mb-0">Localization</h3>
                                            </div>
                                        </div>
                                        <div className="card-body p-4">
                                            <div className="list-group list-group-flush">

                                                <div className="d-flex flex-column gap-4">
                                                    <InfoBlock
                                                        label="Country"
                                                        value={companyProfile.country}
                                                        subValue={companyProfile.countryCode}
                                                        icon={Flag}
                                                    />
                                                    <InfoBlock
                                                        label="Language"
                                                        value={companyProfile?.languages?.map(l => l.language).join(', ')}
                                                        subValue={companyProfile.defaultLanguageCode}
                                                        icon={Languages}
                                                    />
                                                    <InfoBlock
                                                        label="Currency"
                                                        value="USD - US Dollar"
                                                        subValue="Primary Currency"
                                                        icon={Coins}
                                                    />
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>


                        </div>
                    </div>
                </div>
            </div>
        </div> :<CompanyInfoEdit/>}

        </>
    );
}

function InfoBlock({ label, value, subValue, icon: Icon, isLink = false }) {
    return (
        <div className="d-flex gap-3 align-items-start">
            <div className="bg-light p-2 rounded-3 text-secondary">
                <Icon size={18} />
            </div>
            <div className="overflow-hidden">
                <small className="text-uppercase text-muted fw-bold d-block mb-1" style={{ fontSize: '10px' }}>{label}</small>
                <div className="text-truncate">
                    {isLink ? (
                        <a href={value?.startsWith('http') ? value : `https://${value}`} target="_blank" rel="noopener noreferrer" className="text-dark fw-bold text-decoration-none d-flex align-items-center gap-1">
                            {value}
                            <ChevronRight size={12} className="text-primary" />
                        </a>
                    ) : (
                        <span className="text-dark fw-bold">{value}</span>
                    )}
                </div>
                {subValue && <small className="text-muted d-block mt-1">{subValue}</small>}
            </div>
        </div>
    );
}




