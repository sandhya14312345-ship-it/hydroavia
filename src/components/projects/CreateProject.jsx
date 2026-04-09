
import { Modal, Button } from 'rsuite';
import PropTypes from "prop-types";
import React from 'react';
const CreateProjectForm = React.lazy(() => import('./CreateProjectForm'));

function CreateProject({ newProjectModal, handleCreateModalClose }) {


    return (
        <>
            <Modal open={newProjectModal} onClose={handleCreateModalClose} backdrop="static">
                <Modal.Header>
                    <Modal.Title>Add New Project</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <CreateProjectForm />
                </Modal.Body>
                <Modal.Footer>
                    <Button onClick={handleCreateModalClose} appearance="subtle">
                        Cancel
                    </Button>
                    <Button onClick={handleCreateModalClose} appearance="primary">
                        Ok
                    </Button>
                </Modal.Footer>
            </Modal>

        </>
    );
}

export default CreateProject;

CreateProject.propTypes = {
    newProjectModal: PropTypes.bool,
    handleCreateModalClose: PropTypes.func,

};