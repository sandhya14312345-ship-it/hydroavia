
import { Container, Row, Col, Button, Form } from "react-bootstrap";
import { useForm } from 'react-hook-form';
import axiosConfig from "../../utilities/axiosConfig"
import CryptoJS from "crypto-js";
import { useNavigate } from "react-router-dom";

import axios from "axios"

import "./Login.css"
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setToken } from "../../app/reducers/tokenSlice";


function hexToRgb(hex) {
  const r = parseInt(hex.substring(1, 3), 16);
  const g = parseInt(hex.substring(3, 5), 16);
  const b = parseInt(hex.substring(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}



export default function Login() {

  const navigateTo = useNavigate();
  const dispatch = useDispatch()

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError
  } = useForm();

  const handleLogin = (e) => {
    axiosConfig
      .post("/login", {
        data: CryptoJS.AES.encrypt(JSON.stringify(e), "Coartha").toString(),
      })
      .then((res) => {
        console.log(res)

        if (res?.data?.status) {
          navigateTo("/home")
        } else {
          setError("password", {
            type: "manual",
            message: "* " + res?.data?.message,
          });
        }
      }).catch(err => {
        console.log(err)
        if (err?.response?.data.message.includes("user not found")) {
          setError("email", {
            type: "manual",
            message: "* Invalid Email",
          });
        } else {
          console.log(err.response)
          setError("password", {
            type: "manual",
            message: "* " + err?.response?.data?.message,
          });
        }
      })
  }
  useEffect(() => {
    axios.get("/theme/getheme").then(res => {
       const primaryColor = res?.data?.data?.companyProfile?.theme?.themeColor ?? "#0d6efd"; 
      console.log(res?.data?.data?.companyProfile?.theme?.landingPageImage)
      const box = document.getElementById("logincontainer");
      box.style.backgroundImage = `url('${res?.data?.data?.companyProfile?.theme?.landingPageImage}')`; box.style.backgroundSize = "cover";
      box.style.backgroundPosition = "center";
      document.documentElement.style.setProperty("--bs-primary", primaryColor);

     

      document.documentElement.style.setProperty("--bs-primary", primaryColor);
      document.documentElement.style.setProperty(
        "--bs-primary-rgb",
        hexToRgb(primaryColor)
      );

    }).catch(err => {


      console.log(err?.message)
    })
  }, [])

  useEffect(() => {
    axios.get("/getUserToken").then(res => {
      if (res?.data?.isLoggedIn) {
        dispatch(setToken(res?.data?.token))
        navigateTo("/dashboard")
      }
    }).catch(err => {
      console.log(err?.message)
    })
  }, [])


  console.log(errors)

  return (
    <div style={styles.page} >
      <Container className="d-flex justify-content-center align-items-center min-vh-100">
        <div style={styles.card} className="shadow-lg">
          <Row className="h-100 g-0">
            {/* LEFT SIDE */}
            <Col md={6} style={styles.left} className="d-none d-md-flex" id="logincontainer">
              <div style={styles.overlay} />
              <div style={styles.leftContent}>
                <div style={styles.quote}>
                  <h4 className="fw-medium text-center d-none">
                    TRAVEL IS THE ONLY THING<br />
                    YOU BUY THAT MAKES YOU<br />
                    RICHER
                  </h4>
                </div>

                <div className="d-flex justify-content-center gap-3">
                  <i className="fab fa-facebook-f" style={styles.leftIcon}></i>
                  <i className="fab fa-twitter" style={styles.leftIcon}></i>
                  <i className="fab fa-instagram" style={styles.leftIcon}></i>
                </div>
              </div>
            </Col>

            {/* RIGHT SIDE */}
            <Col md={6} style={styles.right}>
              <div className="text-center mb-4 position-relative">
                <span style={styles.lineLeft} />
                <h5 className="fw-medium text-white">HydroAvia </h5>
                <span style={styles.lineRight} />
              </div>

              <div className="d-flex justify-content-center gap-3 mb-3 d-none">
                <div style={styles.socialIcon}><i className="fab fa-facebook-f"></i></div>
                <div style={styles.socialIcon}><i className="fab fa-google-plus-g"></i></div>
                <div style={styles.socialIcon}><i className="fab fa-linkedin-in"></i></div>
              </div>

              <p className="text-center text-white-50 mb-4 d-none">or use your email account</p>

              <Form className="mt-4" onSubmit={handleSubmit()}>
                <Form.Group className="mb-4 position-relative">
                  <Form.Control
                    type="email"
                    placeholder="Email"
                    style={styles.input}
                    {...register("email", {
                      required: true,
                      validate: {
                        emptyValue: (v) => {
                          return v.replace(/\s/g, "").length > 3;
                        },
                      },
                    })}
                  />
                  <i className="far fa-user" style={styles.inputIcon}></i>
                </Form.Group>

                {errors.email?.type === "required" && (
                  <span className="text-danger">Please enter email</span>
                )}
                {errors.email?.type === "emptyValue" && (
                  <span className="text-danger">Please enter email</span>
                )}
                {errors.email?.type === "manual" && (
                  <span className="text-danger">{errors?.email?.message}</span>
                )}
                <Form.Group className="mb-3 position-relative">
                  <Form.Control
                    type="password"
                    placeholder="Password"
                    style={styles.input}
                    {...register("password", {
                      required: true,
                      validate: {
                        emptyValue: (v) => {
                          return v.replace(/\s/g, "").length > 3;
                        },
                      },
                    })}
                  />
                  <i className="far fa-eye-slash" style={styles.inputIcon}></i>
                </Form.Group>
                {errors.password?.type === "required" && (
                  <span className="text-danger">Please enter password</span>
                )}
                {errors.password?.type === "emptyValue" && (
                  <span className="text-danger">Please enter password</span>
                )}
                {errors.password?.type === "manual" && (
                  <span className="text-danger">{errors?.password?.message}</span>
                )}
                <div className="text-end mb-4">
                  <a href="#" className="text-white text-decoration-none small">Forgot Your Password ?</a>
                </div>

                <Button style={styles.button} className="w-100 rounded-pill fw-medium" onClick={handleSubmit(handleLogin)}>
                  Login
                </Button>
              </Form>
            </Col>
          </Row>
        </div>
      </Container>
    </div>
  );
}

const styles = {
  page: {
    background: "linear-gradient(120deg, var(--bs-primary) 60%, #ffffff 40%)",
    minHeight: "100vh",
  },
  card: {
    width: "1000px",
    height: "550px",
    backgroundColor: "var(--bs-primary)",
    borderRadius: "18px",
    overflow: "hidden",
  },
  left: {
    backgroundImage:
      "url(https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80)",
    backgroundSize: "cover",
    backgroundPosition: "center",
    position: "relative",
    color: "#fff",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(33, 69, 125, 0.45)",
  },
  leftContent: {
    position: "relative",
    height: "100%",
    padding: "40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  quote: {
    marginTop: "60px",
  },
  leftIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.9)",
    color: "var(--bs-primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  right: {
    padding: "60px 50px",
    color: "#fff",
  },
  socialIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    border: "1px solid #fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    cursor: "pointer",
  },
  input: {
    background: "transparent",
    border: "none",
    borderBottom: "1px solid rgba(255,255,255,0.7)",
    borderRadius: 0,
    color: "#fff",
    paddingRight: "30px",
  },
  inputIcon: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#fff",
  },
  button: {
    backgroundColor: "#fff",
    color: "var(--bs-primary)",
    border: "none",
    padding: "14px",
    letterSpacing: "1px",
  },
  lineLeft: {
    position: "absolute",
    left: "90px",
    top: "50%",
    width: "40px",
    height: "2px",
    background: "#fff",
  },
  lineRight: {
    position: "absolute",
    right: "90px",
    top: "50%",
    width: "40px",
    height: "2px",
    background: "#fff",
  },
};
