import { v4 as uuidv4 } from "uuid";
// import Form from "react-bootstrap/Form";
import { Checkbox } from "rsuite";
import PropTypes from "prop-types";
// import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faTimes } from "@fortawesome/free-solid-svg-icons";
function capitalizeWords(str) {
    return str
        .replace(/\b[a-z]/g, function (letter) {
            return letter.toUpperCase();
        })
        .replace(/(?<=[a-z])(?=[A-Z])/g, " ");
}

const RoleAccesBilities = ({
    accessbilities,
    headdingSize = 24,
    parentKey = "",
    accessbilitiesRef,
    type,
    changecheckbox,
    companyAcess,
}) => {

    
    console.log(accessbilities)
    const onChange = (checked, path) => {
        const keys = path.split(".");
        const updated = structuredClone(accessbilitiesRef.current);
        keys.reduce((acc, curr, index) => {
            if (index === keys.length - 1) {
                acc[curr] = checked;
            }
            return acc[curr];
        }, updated);

        accessbilitiesRef.current = updated;
        changecheckbox(updated);
    };
    const changechecked = (val) => {
        changecheckbox(val);
    };
    return (
        <>
            {accessbilities &&
                Object.keys(accessbilities)?.length > 0 &&
                Object.keys(accessbilities).map((key, index) => {
                    let pathTokey = parentKey + (parentKey != "" ? "." : "") + key;

                    if (
                        accessbilities &&
                        accessbilities[key] &&
                        typeof accessbilities[key] === "object" &&
                        !Array.isArray(accessbilities[key])
                    ) {
                        return (
                            <div key={uuidv4()}>
                                <div
                                    className="role-accessbilities-title pb-2"
                                    style={{ fontSize: headdingSize }}
                                >
                                    {capitalizeWords(key)}
                                </div>
                                <div className="row">
                                    {key
                                        ? (
                                            <RoleAccesBilities
                                                accessbilities={accessbilities[key]}
                                                headdingSize={headdingSize - 2}
                                                parentKey={parentKey + (parentKey != "" ? "." : "") + key}
                                                accessbilitiesRef={accessbilitiesRef}
                                                type={type}
                                                changecheckbox={changechecked}
                                            />
                                        ) : (
                                            <RoleAccesBilities
                                                accessbilities={accessbilities[key]}
                                                headdingSize={headdingSize - 2}
                                                parentKey={parentKey + (parentKey != "" ? "." : "") + key}
                                                accessbilitiesRef={accessbilitiesRef}
                                                type={type}
                                                changecheckbox={changechecked}
                                            />
                                        )}
                                </div>

                                <hr className="pt-1" id={`rolehr_${key}`} />
                            </div>
                        );
                    } else {
                        if (
                            (accessbilities && accessbilities[key]) ||
                            (accessbilities[key] == false
                                || typeof accessbilities[key] === "boolean")
                        ) {
                            return (
                                <div key={uuidv4()} className="col-3 mt-1">
                                    {type == "ViewRole" ? (
                                        <div>
                                            {typeof accessbilities[key] == "boolean" && (
                                                <span>{capitalizeWords(key)}</span>
                                            )}
                                            {typeof accessbilities[key] == "boolean" && (
                                                <span>
                                                    {accessbilities &&
                                                        accessbilities[key] ? (
                                                        <FontAwesomeIcon
                                                            icon={faCheck}
                                                            className="text-success mx-2"
                                                        />
                                                    ) : (
                                                        <FontAwesomeIcon
                                                            icon={faTimes}
                                                            className="text-danger mx-2"
                                                        />
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    ) : (
                                        <div>
                                            {typeof accessbilities[key] == "boolean" && (
                                                <Checkbox
                                                    defaultChecked={
                                                        accessbilities[key]
                                                    }
                                                    onChange={(val, checked) => {
                                                        onChange(checked, pathTokey);
                                                    }}

                                                >
                                                    <span

                                                    >
                                                        {capitalizeWords(key)}
                                                    </span>
                                                    <span>
                                                    </span>
                                                </Checkbox>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        }
                        return null;
                    }
                })}
        </>
    );
};

RoleAccesBilities.propTypes = {
    accessbilities: PropTypes.any.isRequired,
    headdingSize: PropTypes.number,
    parentKey: PropTypes.string,
    accessbilitiesRef: PropTypes.any.isRequired,
    type: PropTypes.string,
    changecheckbox: PropTypes.func,
    companyAcess: PropTypes.any,
};

export default RoleAccesBilities;
