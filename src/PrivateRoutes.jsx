import React, { useEffect, useState } from 'react';
import axios from "axios"
import { useDispatch, useSelector } from 'react-redux';
import { selectToken, setToken } from './app/reducers/tokenSlice';
import Layout from './Layout';
import { Navigate, useNavigate } from 'react-router-dom';
const FullPageLoader =React.lazy(()=>import( './FullPageLoader'));

function setFavicon(url) {
    let link = document.querySelector("link[rel~='icon']");

    if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
    }

    // Add version to prevent caching
    link.href = url + "?v=" + new Date().getTime();
}


function PrivateRoutes() {
    const [isLoading, setIsloading] = useState(true)
    const toekn = useSelector(selectToken)
    const dispatch = useDispatch()
    const navigateTo = useNavigate()
    const getLightColor = (hex) => `${hex}15`;

    useEffect(() => {
        axios.get("/theme/getheme").then(res => {
            console.log(res?.data?.data?.companyProfile?.theme?.landingPageImage)
            setFavicon(res?.data?.data?.companyProfile?.theme?.favicon)
            document.documentElement.style.setProperty("--bs-primary", res?.data?.data?.companyProfile?.theme?.themeColor);
                document.querySelectorAll(".btn-primary").forEach(btn => {
                btn.style.setProperty("--bs-btn-bg", res?.data?.data?.companyProfile?.theme?.themeColor);
                btn.style.setProperty("--bs-btn-border-color", res?.data?.data?.companyProfile?.theme?.themeColor);
                document.documentElement.style.setProperty('--primary-color-light', getLightColor(res?.data?.data?.companyProfile?.theme?.themeColor));

            });
        }).catch(err => {

            console.log(err?.message)
        })
    }, [])

    useEffect(() => {
        axios.get("/getUserToken").then(res => {
            if (res?.data?.isLoggedIn) {
                dispatch(setToken(res?.data?.token))
                setIsloading(false)
            } else {
                navigateTo("/login")
                setIsloading(false)
            }
        }).catch(err => {
            navigateTo("/login")
            setIsloading(false)
            console.log(err?.message)
        })
    }, [])

    return (
        <>

            {isLoading ? <FullPageLoader></FullPageLoader> : <>
                {!toekn && toekn == undefined ? (
                    <Navigate to="/login" replace />
                ) : <Layout></Layout>}
            </>
            }

        </>
    );
}

export default PrivateRoutes;