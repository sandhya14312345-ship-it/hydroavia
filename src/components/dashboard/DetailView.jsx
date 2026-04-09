
import React from 'react';
import { StatusBadge } from './StatusBadge';

export const DetailView = () => {
    const currentFloor = 25;
    const floorStatuses = [
        { id: 1, type: 'Critical' },
        { id: 2, type: 'Issue' },
        { id: 3, type: 'Pass' },
        { id: 4, type: 'Pass' },
        { id: 5, type: 'Pass' },
    ];
    return (
        <div className="col-12 col-md-8 col-lg-9 d-flex flex-column gap-4 ps-md-4">
            <div className="card border shadow-none p-4 rounded-4 bg-white">
                <div className="row g-4 align-items-center">
                    {/* Building Image Section */}
                    <div className="col-12 col-xl-8">
                        <div className="ratio ratio-16x9 rounded-4 overflow-hidden shadow-sm border">
                            <img
                                src="/images/Construction.jpeg" 
                                alt="Building Construction"
                                className="object-fit-cover"
                            />
                        </div>
                    </div>

                    {/* Floor Status Section */}
                    <div className="col-12 col-xl-4">
                        <div className="p-2">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className=" fw-bold text-dark mb-0">Floor {currentFloor}</h5>
                            </div>

                            <div className="d-flex flex-column gap-3">
                                {floorStatuses.map((status) => (
                                    <div key={status.id} className="d-flex">
                                        <StatusBadge type={status.type} />
                                    </div>
                                ))}
                            </div>

                          
                        </div>
                    </div>
                </div>
            </div>

            {/* Detail Footer Stats */}
            <div className="row g-3">
                <div className="col-12 col-md-4">
                    <div className="card border shadow-none p-3 rounded-3 h-100 bg-white">
                        <div className="d-flex align-items-center gap-3 text-secondary">
                            <div className="bg-light p-2 rounded-2 border">
                                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                            </div>
                            <div>
                                <div className="small text-muted">Project ID</div>
                                <span className="">Mission 93</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card border shadow-none p-3 rounded-3 h-100 bg-white">
                        <div className="d-flex align-items-center gap-3 text-secondary">
                            <div className="bg-light p-2 rounded-2 border">
                                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            </div>
                            <div>
                                <div className="small text-muted">Section</div>
                                <span className="">HA-07</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card border shadow-none p-3 rounded-3 h-100 bg-white">
                        <div className="d-flex align-items-center justify-content-between text-secondary w-100">
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-light p-2 rounded-2 border">
                                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                </div>
                                <div>
                                    <div className="small text-muted">Month</div>
                                    <span className="">May 2024</span>
                                </div>
                            </div>
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
