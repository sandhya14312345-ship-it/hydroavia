
import React from 'react';
import { Search, Bell, MoreVertical } from 'lucide-react';
import UserProfile from '../UserProfile';
import { Avatar, Badge, HStack, IconButton } from 'rsuite';



const Header = () => {
  return (
    <header className="d-flex align-items-center justify-content-between mb-5 sticky-top " style={{ backgroundColor: 'rgba(249, 250, 251, 0.8)', backdropFilter: 'blur(8px)' }}>
      <h1 className="h4 fw-bold mb-0 text-dark " style={{visibility:"hidden"}}>Garden View</h1>
      
      <div className="d-flex align-items-center gap-4">
        <div className="search-container position-relative">
          <Search className="search-icon" size={18} />
          <input 
            type="text" 
            placeholder="Search" 
            className="form-control bg-white shadow-none"
            style={{ width: '300px' }}
          />
        </div>

        <div className="d-flex align-items-center gap-3 ps-4 border-start">
          <button className="btn btn-link p-2 text-muted position-relative shadow-none">
            <Badge content={6}>
              <Bell size={20} />
            </Badge>
            <span className="position-absolute translate-middle bg-danger border border-white rounded-circle" style={{ top: '12px', right: '4px', width: '8px', height: '8px' }}></span>
          </button>
          
          <div className="d-flex align-items-center gap-2 cursor-pointer">
            <div className="position-relative">
              {/* <img 
                src="https://i.pravatar.cc/150?u=caitlyn" 
                alt="Profile" 
                className="rounded-circle border"
                style={{ width: '36px', height: '36px' }}
              /> */}
              <UserProfile/>
              
              <span className="position-absolute bottom-0 end-0 bg-success border border-white rounded-circle" style={{ width: '10px', height: '10px' }}></span>
            </div>
            <span className="small fw-semibold text-dark d-none d-md-inline">Haindhavi</span>
          </div>
          <button className="btn btn-link p-1 text-muted shadow-none">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
