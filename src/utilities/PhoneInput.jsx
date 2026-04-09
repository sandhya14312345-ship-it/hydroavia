import React from "react";
import "react-phone-number-input/style.css";
import Phone from "react-phone-number-input";

import PropTypes from "prop-types";
import "./telephone.css";
function PhoneInput({ onChange, defaultCountry, value }) {
  return (
    <>
      <Phone
        defaultCountry={defaultCountry}
        // defaultValue={value}
        containerClass="my-container-class"
  inputClass="my-input-class"
        className="from-control"
        placeholder="Enter phone number"
        value={value}
        onChange={onChange}
      />
    </>
  );
}
export default PhoneInput;

PhoneInput.propTypes = {
  defaultCountry: PropTypes.string,
  onChange: PropTypes.func,
  value: PropTypes.string,
};
