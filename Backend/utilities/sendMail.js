import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: "yallasandhya987@gmail.com",
        pass: "xtkh kkws vmxs oevy"
    }
});


export async function sendMail(logo, missionName, filesCount, owner, members, createdDate, logoPath) {
    try {
        const info =
            await transporter.sendMail({
                from: "",
                to: "",
                subject: `${missionName} Created`,
                html: missionTemplate(logo, missionName, filesCount, owner, members, createdDate),
                attachments: [
                    {
                        filename: logo,
                        path: logoPath,
                        cid: "missionlogo"
                    }
                ]
            });
        console.log("Email sent:", info.response);
    } catch (error) {
        console.log("Error sending email:", error);
    }
}


const missionTemplate = (logo, missionName, filesCount, owner, members, createdDate) => {


    console.log(members)

    const membersHtml = members
        .map(m => `<li style="margin:4px 0">${m}</li>`)
        .join("");

    return `
<div style="font-family:Arial,Helvetica,sans-serif;background:#f4f6f8;padding:30px">

  <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:10px;padding:25px">

    <!-- Mission Header -->
    <div style="text-align:center;margin-bottom:20px">
      <img src="cid:missionlogo" width="80" style="border-radius:8px"/>
      <h2 style="margin:10px 0;color:#333">${missionName}</h2>
    </div>

    <!-- Mission Info -->
    <table width="100%" style="border-collapse:collapse">

      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;font-weight:bold">
          Owner
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee">
          ${owner}
        </td>
      </tr>

      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;font-weight:bold">
          Files Count
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee">
          ${filesCount}
        </td>
      </tr>

      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;font-weight:bold">
          Created Date
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee">
          ${createdDate}
        </td>
      </tr>

    </table>

    <!-- Members -->
    <div style="margin-top:20px">
      <h3 style="margin-bottom:10px;color:#333">Mission Members</h3>

      <ul style="padding-left:18px;color:#555">
        ${membersHtml}
      </ul>
    </div>

  </div>

</div>
`;
};

