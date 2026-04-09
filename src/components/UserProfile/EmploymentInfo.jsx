
import React, { useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  Hash,
  Globe,
  Languages,
  Building2
} from 'lucide-react';
import { motion } from 'motion/react';

import { useUserDetails } from '../../app/customHooks/UseUserDetails';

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

function EmploymentInfo() {
    const { userDetails } = useUserDetails()
    return (
        <>

             
                         <motion.div
                           initial={{ opacity: 0, y: 10 }}
                           animate={{ opacity: 1, y: 0 }}
                         >
                           <div className="d-flex align-items-center gap-3 mb-5">
                             <div className="blue-accent"></div>
                             <h2 className="h3 fw-bold mb-0">Employment Info</h2>
                           </div>
                           <div className="list-group list-group-flush">
                             <DetailRow
                               icon={<Building2 size={18} />}
                               label="Company Name"
                               value="Hydroavia"
                             />
                             <DetailRow
                               icon={<UserIcon size={18} />}
                               label="Role"
                               value={userDetails?.role}
                             />
                             <DetailRow
                               icon={<Building2 size={18} />}
                               label="Department"
                               value="Operations"
                             />
                           </div>
                         </motion.div>
                       

        </>
    );
}

export default EmploymentInfo;