import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Container } from "react-bootstrap";

function DetailPage() {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [department, setDepartment] = useState(null);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const empRes = await axios.get(`http://localhost:9999/employees/${id}`);
        setEmployee(empRes.data);

        const depRes = await axios.get(
          `http://localhost:9999/departments/${empRes.data.depId}`,
        );

        setDepartment(depRes.data);
        const projectRes = await axios.get("http://localhost:9999/projects");
        setProjects(projectRes.data);

        const workRes = await axios.get("http://localhost:9999/workons");
        setWorkons(workRes.data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchData();
  }, [id]);

  const getEmployeeProjects = () => {
    const works = workons.filter((w) => Number(w.empId) === Number(id));

    if (works.length === 0) {
      return "Chưa tham gia";
    }

    return works
      .map((work) => {
        const project = projects.find(
          (p) => Number(p.id) === Number(work.proId),
        );

        return project?.proName;
      })
      .join(", ");
  };

  if (!employee) {
    return <h2>Loading...</h2>;
  }

  return (
    <Container>
      <h1>Employee Profile : </h1>

      <table>
        <tbody>
          <tr>
            <th>Mã nhân viên</th>
            <td>{employee.id}</td>

            <th>Giới tính</th>
            <td>{employee.empGender}</td>
          </tr>

          <tr>
            <th>Ngày sinh</th>
            <td>{employee.empBirthdate}</td>

            <th>Mức lương</th>
            <td>{employee.empSalary.toLocaleString()} VND</td>
          </tr>

          <tr>
            <th>Phòng ban</th>
            <td>{department?.depName}</td>
          </tr>
          <tr>
            <th>Dự án đang tham gia</th>
            <td>{getEmployeeProjects()}</td>
          </tr>
        </tbody>
      </table>

      <br />

      <Link to="/"><button>Quay lại danh sách</button></Link>
    </Container>
  );
}

export default DetailPage;
