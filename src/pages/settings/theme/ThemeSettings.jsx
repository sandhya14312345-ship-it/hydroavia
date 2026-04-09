
import React, { useState, useEffect } from 'react';
import { Palette, ImageIcon, Globe } from 'lucide-react';
const ThemeSettingsEdit =React.lazy(()=>import( '../../../components/settings/theme/ThemeSettingsEdit'));
import { useGetcomapnydetailsQuery } from '../../../services/company/company';
import { Trans } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { useUserDetails } from '../../../app/customHooks/UseUserDetails';

const ThemeSettingsPage= () => {
  const [isEditing, setIsEditing] = useState(true);
  const [settings, setSettings] = useState({});
  const {companyID}=useParams()
  const {userDetails}=useUserDetails()
  const {data}=useGetcomapnydetailsQuery(companyID ?? userDetails?.companyID)

  const handleEdit = () => {
    setIsEditing(false);
  };

  useEffect(()=>{
    if(data?.status){
      setSettings({...data?.data?.companyProfile.theme,companyID:data?.data?._id})
    }
  },[data?.data?.companyProfile?.theme])
  

  return (
    <>
  {isEditing ?  <div className="container py-5 animate-fade-in">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3">
        <div>
          <h1 className="h3 fw-bold mb-1"> <Trans i18nKey="themeSettings" defaults="Theme Settings" /></h1>
    
        </div>
        
        <div className="d-flex gap-2">      
         
              <button onClick={handleEdit} className="btn btn-primary btn-sm  shadow-sm">
                    <Trans i18nKey="edit" defaults="Edit" />
              </button>
            

        </div>
      </div>

      <div className="card card-hydro border-0 overflow-hidden mb-5">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="bg-light">
              <tr>
                <th className="px-4 py-3 fw-bold text-secondary small text-uppercase" style={{ letterSpacing: '0.05em' }}>Branding Asset</th>
                <th className="px-4 py-3 fw-bold text-secondary small text-uppercase" style={{ letterSpacing: '0.05em' }}>Configuration</th>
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
                      <div className="fw-bold small"><Trans i18nKey="themeColor" defaults="Theme Color" /></div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                 
                    <div className="d-flex align-items-center gap-2">
                      <div className="rounded border shadow-sm" style={{ width: '24px', height: '24px', backgroundColor: settings.themeColor }}></div>
                    </div>
                  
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
                      <div className="fw-bold small"> <Trans i18nKey="loginPageBackgroundImage" defaults="Login Page Background Image" /></div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                 
                    <div className="d-flex align-items-center gap-3">
                      <img src={settings.landingPageImage}  className="rounded border shadow-sm object-fit-cover" style={{ width: '100px', height: '50px' }} />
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
                      <div className="fw-bold small"> <Trans i18nKey="favicon" defaults="Favicon" /></div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                 
                    <div className="d-flex align-items-center gap-3">
                      <img src={settings.favicon} alt="Favicon" className="rounded border shadow-sm object-fit-contain p-1" style={{ width: '40px', height: '40px' }} />
                    </div>
                  
                </td>
                
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="row g-4 mt-2 d-none">
        <div className="col-md-6">
          <div className="card card-hydro p-4 h-100 border-0">
            <h6 className="fw-bold text-secondary text-uppercase mb-4" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>Component Preview</h6>
            <div className="d-flex flex-wrap gap-3">
              <button className="btn btn-primary-custom" style={{ backgroundColor:  'var(--primary-color)' }}>Primary Action</button>
              <button className="btn btn-light fw-bold" style={{ color: 'var(--primary-color)', backgroundColor:'var(--primary-color-light)' }}>Secondary</button>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card card-hydro p-4 h-100 border-0">
            <h6 className="fw-bold text-secondary text-uppercase mb-4" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>Hero Background</h6>
            <div className="position-relative rounded-3 overflow-hidden" style={{ height: '100px' }}>
              <img src={ settings.landingPageImage} className="w-100 h-100 object-fit-cover" />
              <div className="position-absolute inset-0 bg-dark opacity-25"></div>
              <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center">
                <span className="badge bg-white bg-opacity-10 text-white border border-white border-opacity-25 px-3 py-2 fw-bold">Enterprise View</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>:<React.Suspense fallback={`loading`}><ThemeSettingsEdit setIsEditing={setIsEditing} themeData={settings}/></React.Suspense> }

    </>
  );
};

export default ThemeSettingsPage;



















// import React, { useState, useRef } from 'react';
// import { Palette, ImageIcon, Globe, Edit3, Save, X, Check, RotateCcw, Upload } from 'lucide-react';


// const DEFAULT_SETTINGS = {
//   themeColor: '#3B82F6',
//   landingPageImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1000',
//   favicon: 'https://cdn-icons-png.flaticon.com/512/2913/2913520.png'
// };

// const ThemeSettingsPage= () => {
//   const [isEditing, setIsEditing] = useState(false);
//   const [settings, setSettings] = useState(DEFAULT_SETTINGS);
//   const [tempSettings, setTempSettings] = useState(settings);
  
//   const landingFileInputRef = useRef(null);
//   const faviconFileInputRef = useRef(null);

//   const getLightColor = (hex) => `${hex}15`;

//   const applyTheme = (color) => {
//     document.documentElement.style.setProperty('--primary-color', color);
//     document.documentElement.style.setProperty('--primary-color-light', getLightColor(color));
//   };

//   const handleEdit = () => {
//     setTempSettings(settings);
//     setIsEditing(true);
//   };

//   const handleCancel = () => setIsEditing(false);

//   const handleReset = () => {
//     setSettings(DEFAULT_SETTINGS);
//     applyTheme(DEFAULT_SETTINGS.themeColor);
//     setIsEditing(false);
//   };

//   const handleSave = () => {
//     setSettings(tempSettings);
//     applyTheme(tempSettings.themeColor);
//     setIsEditing(false);
//   };

//   const handleFileUpload = (e, field) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setTempSettings(prev => ({ ...prev, [field]: reader.result  }));
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   return (
//     <div className="container py-5 animate-fade-in">
//       <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3">
//         <div>
//           <h1 className="h3 fw-bold mb-1">Theme Settings</h1>
    
//         </div>
        
//         <div className="d-flex gap-2">
//           {!isEditing ? (
//             <>
//               <button onClick={handleReset} className="btn btn-outline-secondary btn-sm fw-semibold d-flex align-items-center gap-2 px-3 py-2">
//                 <RotateCcw size={16} /> Reset
//               </button>
//               <button onClick={handleEdit} className="btn btn-white border border-secondary-subtle btn-sm fw-semibold d-flex align-items-center gap-2 px-3 py-2 shadow-sm">
//                 <Edit3 size={16} /> Edit Branding
//               </button>
//             </>
//           ) : (
//             <>
//               <button onClick={handleCancel} className="btn btn-light btn-sm fw-semibold d-flex align-items-center gap-2 px-3 py-2">
//                 <X size={16} /> Cancel
//               </button>
//               <button onClick={handleSave} className="btn btn-primary-custom btn-sm fw-semibold d-flex align-items-center gap-2 px-3 py-2 shadow-sm">
//                 <Save size={16} /> Save Changes
//               </button>
//             </>
//           )}
//         </div>
//       </div>

//       <div className="card card-hydro border-0 overflow-hidden mb-5">
//         <div className="table-responsive">
//           <table className="table table-hover align-middle mb-0">
//             <thead className="bg-light">
//               <tr>
//                 <th className="px-4 py-3 fw-bold text-secondary small text-uppercase" style={{ letterSpacing: '0.05em' }}>Branding Asset</th>
//                 <th className="px-4 py-3 fw-bold text-secondary small text-uppercase" style={{ letterSpacing: '0.05em' }}>Configuration</th>
//                 <th className="px-4 py-3 fw-bold text-secondary small text-uppercase text-center" style={{ letterSpacing: '0.05em' }}>Status</th>
//               </tr>
//             </thead>
//             <tbody>
//               {/* Theme Color */}
//               <tr>
//                 <td className="px-4 py-4">
//                   <div className="d-flex align-items-center gap-3">
//                     <div className="p-2 rounded-3" style={{ backgroundColor: 'var(--primary-color-light)' }}>
//                       <Palette size={20} style={{ color: 'var(--primary-color)' }} />
//                     </div>
//                     <div>
//                       <div className="fw-bold small">Brand Primary</div>
//                       <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Accent colors</div>
//                     </div>
//                   </div>
//                 </td>
//                 <td className="px-4 py-4">
//                   {isEditing ? (
//                     <div className="d-flex align-items-center gap-2">
//                       <input type="color" className="form-control form-control-color p-0 border-0" value={tempSettings.themeColor} onChange={e => setTempSettings({...tempSettings, themeColor: e.target.value})} style={{ width: '40px', height: '40px' }} />
//                       <input type="text" className="form-control form-control-sm font-monospace" value={tempSettings.themeColor} onChange={e => setTempSettings({...tempSettings, themeColor: e.target.value})} style={{ width: '100px' }} />
//                     </div>
//                   ) : (
//                     <div className="d-flex align-items-center gap-2">
//                       <div className="rounded border shadow-sm" style={{ width: '24px', height: '24px', backgroundColor: settings.themeColor }}></div>
//                       <span className="font-monospace text-secondary small text-uppercase">{settings.themeColor}</span>
//                     </div>
//                   )}
//                 </td>
//                 <td className="px-4 py-4 text-center">
//                   <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle px-3 py-2">
//                     <Check size={12} className="me-1" /> Live
//                   </span>
//                 </td>
//               </tr>
//               {/* Landing Page Image */}
//               <tr>
//                 <td className="px-4 py-4">
//                   <div className="d-flex align-items-center gap-3">
//                     <div className="p-2 rounded-3 bg-purple-subtle text-purple">
//                       <ImageIcon size={20} />
//                     </div>
//                     <div>
//                       <div className="fw-bold small">Hero Asset</div>
//                       <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Login background</div>
//                     </div>
//                   </div>
//                 </td>
//                 <td className="px-4 py-4">
//                   {isEditing ? (
//                     <div className="d-flex flex-column gap-2">
//                       <div className="input-group input-group-sm">
//                         <input type="text" className="form-control" placeholder="Image URL" value={tempSettings.landingPageImage} onChange={e => setTempSettings({...tempSettings, landingPageImage: e.target.value})} />
//                         <button className="btn btn-outline-secondary d-flex align-items-center gap-1" type="button" onClick={() => landingFileInputRef.current?.click()}>
//                           <Upload size={14} /> Upload
//                         </button>
//                       </div>
//                       <input type="file"
//                       //  ref={landingFileInputRef} 
//                        className="d-none" accept="image/*" onChange={(e) => handleFileUpload(e, 'landingPageImage')} />
//                       {tempSettings.landingPageImage.startsWith('data:') && (
//                         <div className="text-success small d-flex align-items-center gap-1">
//                           <Check size={12} /> Local file uploaded
//                         </div>
//                       )}
//                     </div>
//                   ) : (
//                     <div className="d-flex align-items-center gap-3">
//                       <img src={settings.landingPageImage} alt="Hero" className="rounded border shadow-sm object-fit-cover" style={{ width: '100px', height: '50px' }} />
//                       <span className="text-secondary small text-truncate" style={{ maxWidth: '200px' }}>{settings.landingPageImage}</span>
//                     </div>
//                   )}
//                 </td>
//                 <td className="px-4 py-4 text-center">
//                   <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle px-3 py-2">
//                     <Check size={12} className="me-1" /> Live
//                   </span>
//                 </td>
//               </tr>
//               {/* Favicon */}
//               <tr>
//                 <td className="px-4 py-4">
//                   <div className="d-flex align-items-center gap-3">
//                     <div className="p-2 rounded-3 bg-info-subtle text-info">
//                       <Globe size={20} />
//                     </div>
//                     <div>
//                       <div className="fw-bold small">Favicon</div>
//                       <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Browser icon</div>
//                     </div>
//                   </div>
//                 </td>
//                 <td className="px-4 py-4">
//                   {isEditing ? (
//                     <div className="d-flex flex-column gap-2">
//                       <div className="input-group input-group-sm">
//                         <input type="text" className="form-control" placeholder="Icon URL" value={tempSettings.favicon} onChange={e => setTempSettings({...tempSettings, favicon: e.target.value})} />
//                         <button className="btn btn-outline-secondary d-flex align-items-center gap-1" type="button" onClick={() => faviconFileInputRef.current?.click()}>
//                           <Upload size={14} /> Upload
//                         </button>
//                       </div>
//                       <input type="file" 
                      
//                       // ref={faviconFileInputRef}
//                        className="d-none" accept="image/*" onChange={(e) => handleFileUpload(e, 'favicon')} />
//                       {tempSettings.favicon.startsWith('data:') && (
//                         <div className="text-success small d-flex align-items-center gap-1">
//                           <Check size={12} /> Local file uploaded
//                         </div>
//                       )}
//                     </div>
//                   ) : (
//                     <div className="d-flex align-items-center gap-3">
//                       <img src={settings.favicon} alt="Favicon" className="rounded border shadow-sm object-fit-contain p-1" style={{ width: '40px', height: '40px' }} />
//                       <span className="text-secondary small text-truncate" style={{ maxWidth: '200px' }}>{settings.favicon}</span>
//                     </div>
//                   )}
//                 </td>
//                 <td className="px-4 py-4 text-center">
//                   <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle px-3 py-2">
//                     <Check size={12} className="me-1" /> Live
//                   </span>
//                 </td>
//               </tr>
//             </tbody>
//           </table>
//         </div>
//       </div>

//       <div className="row g-4 mt-2 d-none">
//         <div className="col-md-6">
//           <div className="card card-hydro p-4 h-100 border-0">
//             <h6 className="fw-bold text-secondary text-uppercase mb-4" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>Component Preview</h6>
//             <div className="d-flex flex-wrap gap-3">
//               <button className="btn btn-primary-custom" style={{ backgroundColor: isEditing ? tempSettings.themeColor : 'var(--primary-color)' }}>Primary Action</button>
//               <button className="btn btn-light fw-bold" style={{ color: isEditing ? tempSettings.themeColor : 'var(--primary-color)', backgroundColor: isEditing ? getLightColor(tempSettings.themeColor) : 'var(--primary-color-light)' }}>Secondary</button>
//             </div>
//           </div>
//         </div>
//         <div className="col-md-6">
//           <div className="card card-hydro p-4 h-100 border-0">
//             <h6 className="fw-bold text-secondary text-uppercase mb-4" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>Hero Background</h6>
//             <div className="position-relative rounded-3 overflow-hidden" style={{ height: '100px' }}>
//               <img src={isEditing ? tempSettings.landingPageImage : settings.landingPageImage} className="w-100 h-100 object-fit-cover" />
//               <div className="position-absolute inset-0 bg-dark opacity-25"></div>
//               <div className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center">
//                 <span className="badge bg-white bg-opacity-10 text-white border border-white border-opacity-25 px-3 py-2 fw-bold">Enterprise View</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ThemeSettingsPage;
