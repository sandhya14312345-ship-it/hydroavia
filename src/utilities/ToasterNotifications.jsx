import { toast } from "react-toastify";
import { Trans } from "react-i18next";

export const ToasterNotifications = ({
  type = "info",
  message = "",
  header = "",
  options = {},
  values = {},
  target,
  Avatar: avatarContent ,
  username,
}) => {
  const defaultOptions = {
    position: options?.position || "top-right",
    autoClose: options?.autoClose || 5000,
    hideProgressBar: options?.hideProgressBar ?? false,
    closeOnClick: options?.closeOnClick ?? true,
    pauseOnHover: options?.pauseOnHover ?? false,
    draggable: options?.draggable ?? false,
    pauseOnFocusLoss:options?.pauseOnFocusLoss ?? false,
    closeButton: options?.closeButton ?? true,
    ...options,
      style: {
      ...(target
        ? { marginBottom: "120px",marginRight: "100px" , width: "auto"  }
        : {}),}
  };

const i18keyFormat = message  ? message?.replace(/\s+/g, "")?.charAt(0)?.toLowerCase() + message?.replace(/\s+/g, "")?.slice(1) : "";
const headerKey = header  ? header?.replace(/\s+/g, "")?.charAt(0)?.toLowerCase() + header?.replace(/\s+/g, "")?.slice(1) : "";
  const TransMessage = (
    <>
      {header ? (
        <div >
          <div   className="fw-bold fs-6 mt-3"  >
            <Trans i18nKey={headerKey} defaults={header} />
          </div>
          <div className="mt-1">
            <Trans i18nKey={i18keyFormat} defaults={message}/>
          </div>
        </div>
      ) : (avatarContent && username) ? (

        < div >
          <div className="d-flex justify-content-start align-items-start text-align-start">
          {avatarContent && (
            <div  className="me-3">
              {avatarContent}
            </div>
          )}
          {username && (
              <div className="text-primary font-weight-bold fs-6">
                {username}
              </div>
            )}
          </div>
          <div className=" mx-5">
            <Trans i18nKey={i18keyFormat} defaults={message} />
         </div>
        </div>
      ) : (
        <div className={target ? "fw-bold text-black" :""}>
        {
          options?.isHTML? <div dangerouslySetInnerHTML={{ __html: message }} /> : 
        <Trans i18nKey={i18keyFormat} defaults={message} />
        }
     </div>)}
    </>
  );
  switch (type) {
    case "success":
      toast.success(TransMessage, defaultOptions);
      break;
    case "error":
      toast.error(TransMessage, defaultOptions);
      break;
    case "info":
      toast.info(TransMessage, defaultOptions);
      break;
    case "warning":
      toast.warn(TransMessage, defaultOptions);
      break;
    default:
      toast(TransMessage, defaultOptions);
  }
};
