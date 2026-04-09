import { SolarPanel } from "lucide-react";


const changeusrname = (username) => {

  if (
    username?.split(" ")[0] &&
    username?.split(" ")[1] &&
    username?.split(" ")[0][0]
  ) {
    return username.split(" ")[0][0].toUpperCase() + username.split(" ")[1][0].toUpperCase()

  } else if (
    username?.split(" ")[0] &&
    username?.split(" ")[0][0]
  ) {
    return username.split(" ")[0][0].toUpperCase();
  } else {
    return "";
  }
}

export const Avatar = ({ user, size = 'md' }) => {

  const sizeClass = `avatar-${size}`;

  if (user?.profileImage) {
    return (
      <img
        src={"/images/"+user?.profileImage}
        alt={user?.name}
        title={user?.name}
        className={`${sizeClass} rounded-circle border border-light object-fit-cover`}
      />
    );
  }

  return (
    <div style={{ color: "white", backgroundColor: user?.color }} className={`${user?.color} ${sizeClass} avatar-circle`}>
      {changeusrname(user?.name)}
    </div>
  );
};
