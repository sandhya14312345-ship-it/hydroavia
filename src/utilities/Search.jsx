import React, { useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import PropTypes from "prop-types";
import "./Search.css"

function Search({ searchdata, clearsearch }) {

    const searchInput = useRef("");
    const inputSearch = useRef("");
    const changeHandler = (e) => {
        inputSearch.current = e.target.value;
    };
    const handleKeypress = (e) => {
        if (e?.key == "Enter") {
            searchdata(inputSearch.current);
        }
    };

    const search = () => {
        searchdata(inputSearch.current);
    };

    const clear = () => {
        clearsearch();
        searchInput.current.value = "";
        inputSearch.current = ""
    };
    return (
        <>
            <div className="row">
                <div className="col-5"></div>
                <div className="col-6 d-flex align-items-center">
                    <div className="position-relative mb-1 w-100">
                        <input
                            type="text"
                            placeholder="search..."
                            ref={searchInput}
                            onChange={changeHandler}
                            name="searchrole"
                            className="form-control form-control-sm searchBar text-muted"
                            onKeyPress={handleKeypress}
                        />
                        <FontAwesomeIcon
                            icon={faSearch}
                            className="position-absolute text-muted searchIcon"
                            onClick={search}
                            role="button"
                        />
                    </div>
                </div>
                <div className="col-1 d-flex align-items-center" role="button">
                    <div onClick={clear}>Clear</div>
                </div>
            </div>
        </>
    );
}
export default Search;

Search.propTypes = {
    searchdata: PropTypes.func,
    clearsearch: PropTypes.func,
};
