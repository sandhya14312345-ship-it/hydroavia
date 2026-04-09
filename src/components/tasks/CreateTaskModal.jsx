import React, { useState } from 'react';
import { Modal, } from 'rsuite';
import TaskFormPage from './CreateTaskForm';

import {
  Layers, List,

} from 'lucide-react';
import AttachImageTask from './AttachImageTask';

function CreateTaskModal({ createTaskFormShow, attachmentsFiles,setCreateTaskShow }) {
  const [viewMode, setViewMode] = useState('create')

  const handleClose = () => setCreateTaskShow(false);
  return (
    <>


      <Modal open={createTaskFormShow} onClose={handleClose} size={"lg"}>
        <Modal.Header>

        </Modal.Header>
        <Modal.Body>
          <div className='mx-0'>
            <div className="col-md-12 col-lg-12 d-flex justify-content-md-center mx-0 mb-3">
              <div className="btn-group shadow-sm bg-white p-1 rounded-3 border">
                <button
                  onClick={() => setViewMode('create')}
                  className={`btn btn-sm d-flex align-items-center gap-2 px-3 ${viewMode === 'create' ? 'btn-dark' : 'btn-light border-0'}`}
                  title="Card View"
                >
                  <Layers size={16} /> <span className="d-none d-lg-inline small fw-bold">Create</span>
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`btn btn-sm d-flex align-items-center gap-2 px-3 ${viewMode === 'table' ? 'btn-dark' : 'btn-light border-0'}`}
                  title="Table View"
                >
                  <List size={16} /> <span className="d-none d-lg-inline small fw-bold">Link</span>
                </button>


              </div>


            </div>
          </div>


         {viewMode=="create" && <React.Suspense fallback={'loading...'}><TaskFormPage createTaskFormShow={createTaskFormShow} attachmentsFiles={attachmentsFiles} closeTaskForm={handleClose}/></React.Suspense>}

         {viewMode=="table" && <React.Suspense fallback={'loading...'}><AttachImageTask attachmentsFiles={attachmentsFiles}  activeTab={"All"} handleClose={handleClose}/></React.Suspense>}

        </Modal.Body>
        <Modal.Footer>

        </Modal.Footer>
      </Modal>
    </>
  );
}

export default CreateTaskModal;