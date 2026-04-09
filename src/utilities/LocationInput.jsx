import { Autocomplete, useLoadScript } from "@react-google-maps/api";
import { useRef, useState } from "react";

import {
    Modal, Form, SelectPicker, Uploader
} from 'rsuite';

const libraries = ["places"];

export default function LocationAutocomplete() {
    const { isLoaded } = useLoadScript({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY,
        libraries,
    });

    const autoCompleteRef = useRef(null);
    const [address, setAddress] = useState("");

    const onLoad = (autocomplete) => {
        autoCompleteRef.current = autocomplete;
    };

    const onPlaceChanged = () => {
        const place = autoCompleteRef.current.getPlace();
        setAddress(place.formatted_address);
        console.log("Selected Place:", place);
    };

    if (!isLoaded) return <p>Loading...</p>;

    return (
        <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
            <Form.Control
                type="text"

                placeholder="Location"
            />
        </Autocomplete>
    );
}
