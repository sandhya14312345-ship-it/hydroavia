

import React, { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle, TrendingUp, Filter, Plus, Droplets, Settings2, Wind, Fuel, Zap } from 'lucide-react';
import * as echarts from "echarts"

const Reports = () => {
  const pieChartRef = useRef(null);
  const heatmapRef = useRef(null);

  useEffect(() => {
    // Initialize Pie Chart
    if (pieChartRef?.current) {
      const pieChart = echarts.init(pieChartRef.current, 'dark', { backgroundColor: 'transparent' });
      pieChart.setOption({
        tooltip: { trigger: 'item' },
        series: [{
          name: 'Issue Breakdown',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10, borderColor: 'transparent', borderWidth: 2 },
          label: { show: false },
          data: [
            { value: 21, name: 'Critical', itemStyle: { color: '#ff4d4d' } },
            { value: 39, name: 'High', itemStyle: { color: '#ffa500' } },
            { value: 20, name: 'Medium', itemStyle: { color: '#6464ff' } },
            { value: 20, name: 'Low', itemStyle: { color: '#4d4d4d' } }
         ]
        }]
      });
    }

    // Initialize Heatmap
    if (heatmapRef?.current) {
      const heatmap = echarts.init(heatmapRef.current, 'dark', { backgroundColor: 'transparent' });
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const data = [];
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 4; j++) {
          data.push([i, j, Math.floor(Math.random() * 10)]);
        }
      }
      heatmap.setOption({
        tooltip: { position: 'top' },
        grid: { height: '80%', top: '10%' },
        xAxis: { type: 'category', data: days, splitArea: { show: true } },
        yAxis: { type: 'category', data: ['W1', 'W2', 'W3', 'W4'], splitArea: { show: true } },
        visualMap: {
          min: 0, max: 10,
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: '0%',
          show: false,
          inRange: { color: ['#1b1e26', '#ff4d4d'] }
        },
        series: [{
          name: 'Alerts',
          type: 'heatmap',
          data: data,
          label: { show: false },
          emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
        }]
      });
    }
  }, []);

  return (
    <div className="container-fluid p-4 p-lg-5 repair-theme">
      <h2 className="fw-bold mb-4">Repair Tracker <span className="text-secondary opacity-50 fw-normal">Dashboard</span></h2>

      {/* Stats Grid */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Active Repairs', value: '37', color: 'text-wite' },
          { label: 'Estimated Repair Cost', value: '₹1,75L', color: 'text-wite' },
          { label: 'Critical Repairs', value: '8', icon: <AlertCircle className="text-danger" />, color: 'text-danger' },
          { label: 'Completion Rate', value: '89%', icon: <CheckCircle className="text-success" />, color: 'text-success' },
        ].map((stat, i) => (
          <div key={i} className="col-12 col-md-3  card">
            <div className=" repair-card p-4 d-flex align-items-center justify-content-between">
              <div>
                <h2 className={`fw-bold m-0 ${stat.color}`}>{stat.value}</h2>
                <small className="text-secondary">{stat.label}</small>
              </div>
              {stat.icon && <div className="fs-3">{stat.icon}</div>}
            </div>
          </div>
        ))}
      </div>

      <div className="row ">
        {/* Left: Priority List */}
        <div className="col-12 col-lg-4 card shadow-sm">
          <div className="repair-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 className="fw-bold m-0">Repair Priority List</h6>
              <button className="btn btn-link text-secondary text-decoration-none small p-0">+ Record Repair</button>
            </div>
            <div className="vstack gap-3">
              {[
                { title: 'Pipe Leak', loc: 'Cooling Tower 02', time: 'Today', prio: 'Critical', icon: <Droplets size={18} /> },
                { title: 'Valve Replacement', loc: 'Facility C', time: 'In 2 days', prio: 'High', icon: <Settings2 size={18} /> },
                { title: 'Pump Motor Fault', loc: 'Facility B', time: 'In 3 days', prio: 'High', icon: <Zap size={18} /> },
                { title: 'Fan Belt Replacement', loc: 'Boiler Room', time: 'In 4 days', prio: 'Medium', icon: <Wind size={18} /> },
                { title: 'Oil Leak', loc: 'East Pump House', time: 'In 4 days', prio: 'Medium', icon: <Fuel size={18} /> }
              ].map((item, i) => (
                <div key={i} className="border-0 bg-white shadow-sm d-flex align-items-center gap-3 p-3 rounded-3 hover-bg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="bg-dark rounded-circle p-2 border border-secondary border-opacity-25">{item.icon}</div>
                  <div className="flex-grow-1">
                    <p className="m-0 small fw-bold">{item.title}</p>
                    <small className="text-secondary" style={{ fontSize: '0.7rem' }}>{item.loc}</small>
                  </div>
                  <div className="text-end">
                    <small className="d-block text-secondary mb-1" style={{ fontSize: '0.65rem' }}>{item.time}</small>
                    <span className={`badge rounded-1 small ${item.prio === 'Critical' ? 'priority-critical' : item.prio === 'High' ? 'priority-high' : 'priority-medium'}`} style={{ fontSize: '0.65rem' }}>{item.prio.toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: Active Repair Logs */}
        <div className="col-12 col-lg-8 ">
          <div className="repair-card p-4 mb-4 card">
            <h6 className="fw-bold mb-4">Active Repair Logs</h6>
            <div className="table-responsive">
              <table className="table  table-borderless m-0 align-middle">
                <thead>
                  <tr className="text-secondary small border-bottom border-secondary border-opacity-10">
                    <th className="fw-normal py-3">Facility & Asset</th>
                    <th className="fw-normal py-3">Priority</th>
                    <th className="fw-normal py-3">Issue</th>
                    <th className="fw-normal py-3">Status</th>
                    <th className="fw-normal py-3">Due</th>
                  </tr>
                </thead>
                <tbody className="small">
                  {[
                    { asset: '(C) Pump #12', prio: 'Critical', issue: 'Pump Motor Fault', status: 'Medium', due: 'Today' },
                    { asset: '(E) Distillation Column', prio: 'Medium', issue: 'Valve Leak', status: 'Critical', due: 'In 2 days' },
                    { asset: '(C) Cooling Tower 02', prio: 'High', issue: 'Pipe Leak', status: 'Progress', due: 'In 3 days' },
                    { asset: '(F) Fuel Storage Tank', prio: 'Medium', issue: 'Corrosion Repair', status: 'Critical', due: 'In 4 days' },
                    { asset: '(B) Boiler Piping', prio: 'Medium', issue: 'Bolt Replacement', status: 'Assigned', due: 'In 5 days' },
                  ].map((row, i) => (
                    <tr key={i} className="border-bottom border-secondary border-opacity-5">
                      <td className="py-3 fw-medium">{row.asset}</td>
                      <td className="py-3"><span className={`badge rounded-1 ${row.prio === 'Critical' ? 'priority-critical' : row.prio === 'High' ? 'priority-high' : 'priority-medium'}`}>{row.prio}</span></td>
                      <td className="py-3 text-secondary">{row.issue}</td>
                      <td className="py-3"><span className="badge rounded-1 bg-secondary bg-opacity-10 border border-secondary border-opacity-25">{row.status}</span></td>
                      <td className="py-3 text-secondary">{row.due}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="row ">
            {/* Facility Analytics */}
            <div className="col-12 col-md-6 ">
              <div className="repair-card card p-4">
                <h6 className="fw-bold mb-3">Facility Analytics</h6>
                <p className="small text-secondary mb-4">Issue Breakdown</p>
                <div className="row align-items-center">
                  <div className="col-6">
                    <div ref={pieChartRef} style={{ height: '180px' }}></div>
                  </div>
                  <div className="col-6">
                    <div className="mb-3">
                      <small className="text-secondary d-block">Estimated Cost</small>
                      <h4 className="fw-bold m-0 text-white">₹1,75L</h4>
                    </div>
                    <ul className="list-unstyled small vstack gap-2 m-0">
                      <li><span className="badge rounded-circle p-1 me-2" style={{ background: '#ff4d4d' }}></span> Critical <span className="float-end text-secondary">21%</span></li>
                      <li><span className="badge rounded-circle p-1 me-2" style={{ background: '#ffa500' }}></span> High <span className="float-end text-secondary">39%</span></li>
                      <li><span className="badge rounded-circle p-1 me-2" style={{ background: '#6464ff' }}></span> Medium <span className="float-end text-secondary">20%</span></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Alert Distribution */}
            <div className="col-12 col-md-6">
              <div className="repair-card p-4 card">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold m-0">Alert Distribution</h6>
                  <div className="d-flex gap-2">
                    <span className="text-secondary" style={{ fontSize: '0.65rem' }}>Day</span>
                    <span className="text-secondary" style={{ fontSize: '0.65rem' }}>Week</span>
                  </div>
                </div>
                <div ref={heatmapRef} style={{ height: '180px' }}></div>
                <div className="mt-3 vstack gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <input type="checkbox" checked className="form-check-input bg-danger border-0" style={{ width: '12px', height: '12px' }} />
                    <span className="small text-secondary">Corrosion Trends <small className="text-secondary opacity-50">(12 this quarter)</small></span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <input type="checkbox" checked className="form-check-input bg-warning border-0" style={{ width: '12px', height: '12px' }} />
                    <span className="small text-secondary">Valve Failures <small className="text-secondary opacity-50">(18% Facilities)</small></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;

