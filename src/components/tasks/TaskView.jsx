
import { IssueDetails } from './IssueDetails.jsx';
import { ActivitySidebar } from './ActivitySidebar.jsx';
import PropTypes from "prop-types";
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTaskDetails } from '../../app/customHooks/UseTaskDetails.jsx';
import "./taskviewStyle.css"

export const Header = ({ title, setView }) => {
    const navigate = useNavigate()

    return (
        <header className="bg-white border-bottom flex-shrink-0 mt-3">

            <div className="px-3 pb-2 d-flex align-items-center">
                <button className="btn btn-outline-secondary btn-sm me-3 border-secondary-subtle" onClick={() => navigate("/task")}>
                    <ArrowLeft size={16} />
                </button>
                <h1 className="h4 m-0 fw-medium d-flex align-items-center">
                    <span className="text-primary fw-bold me-2 text-uppercase" style={{ fontSize: '1.1rem' }}></span>
                    {title}
                </h1>
            </div>
        </header>
    );
};



const TaskView = ({ setView }) => {


    const { taskDetails } = useTaskDetails()
    console.log(taskDetails)

    return (
        <div className="app-container card border-0 shadow-sm">
            <Header title={taskDetails?.taskName} setView={setView} />

            <main className="Taskmain-content">
                <IssueDetails taskDetails={taskDetails} />
                <ActivitySidebar />
            </main>


        </div>
    );
};


Header.propTypes = {
    title: PropTypes.string,
    setView: PropTypes.func,
}

TaskView.propTypes = {
    setView: PropTypes.func,
}

export default TaskView;


