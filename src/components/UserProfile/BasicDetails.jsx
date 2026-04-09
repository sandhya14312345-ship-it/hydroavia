
import {
  Mail,
  Phone,
  Globe,
  MapPin,
  Hash,
  Languages
} from 'lucide-react';
import { motion } from 'motion/react';
import { useContext, useState } from 'react';
import UserDetailsContext from '../../app/contextapi/UserDetailsContext';
import { Trans } from 'react-i18next';
import PersonalDetailsEdit from './PersonalDetailsEdit';

function DetailRow({ icon, label, value }) {
  return (
    <div className="detail-row">
      <div className="d-flex align-items-center gap-3">
        <div className="text-secondary">
          {icon}
        </div>
        <span className="detail-label">
          {label}
        </span>
      </div>
      <span className="detail-value">
        {value || "—"}
      </span>
    </div>
  );
}

function BasicDetails() {

  const { pageUserDetails, isLoading } = useContext(UserDetailsContext)
  const [openuseredit, setOpenuseredit] = useState(false)

  const languageObj = {
    "en-us": "English (United States)",
    "en-uk": "English (United Kingdom)",
    "fr": "French",
    "de": "German",
    "es": "Spanish (Spain)",
    "ja": "Japanese",
    "te": "Telugu"
  }


  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >

        {!openuseredit ? <>
          <div className='row'>
            <div className='col-6'>
              <div className="d-flex align-items-center gap-3 mb-5">
                <div className="blue-accent"></div>
                <h2 className="h3 fw-bold mb-0">Personal Details</h2>
              </div>
            </div>
            <div className='col-6'>
              <button className='btn btn-sm btn-primary shadow-sm float-end' onClick={() => setOpenuseredit(true)}>Edit</button>
            </div>
          </div>
          <div className="list-group list-group-flush">
            <DetailRow
              icon={<Mail size={18} />}
              label="Email Address"
              value={pageUserDetails?.email}
            />
            <DetailRow
              icon={<Phone size={18} />}
              label="Phone"
              value={pageUserDetails?.mobileno}
            />
            <DetailRow
              icon={<Hash size={18} />}
              label="Employee Code"
              value={pageUserDetails?.userCode}
            />
            <DetailRow
              icon={<Globe size={18} />}
              label="Country"
              value={pageUserDetails?.country}
            />
            <DetailRow
              icon={<Languages size={18} />}
              label="Preferred Language"
              value={languageObj[pageUserDetails?.languageCode]}
            />
          </div>
        </> : <PersonalDetailsEdit setOpenuseredit={setOpenuseredit} pageUserDetails={pageUserDetails} ></PersonalDetailsEdit>}
      </motion.div>

    </>
  );
}

export default BasicDetails;