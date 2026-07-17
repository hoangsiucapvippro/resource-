import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function ListPage() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedDepartments, setSelectedDepartments] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const empRes = await axios.get("http://localhost:9999/employees");
      const depRes = await axios.get("http://localhost:9999/departments");
      const workRes = await axios.get("http://localhost:9999/workons");
      const prjRes = await axios.get("http://localhost:9999/projects");

      setEmployees(empRes.data);
      setDepartments(depRes.data);
      setWorkons(workRes.data);
      setProjects(prjRes.data);
    };

    fetchData();
  }, []);

  const getDepartmentName = (depId) => {
    const department = departments.find((d) => Number(d.id) === Number(depId));
    return department ? department.depName : "";
  };

  const handleDepartment = (depId) => {
    if (selectedDepartments.includes(depId)) {
      setSelectedDepartments(selectedDepartments.filter((id) => id !== depId));
    } else {
      setSelectedDepartments([...selectedDepartments, depId]);
    }
  };

  const employeeList = useMemo(() => {
    let list = [...employees];

    if (search.trim()) {
      const keyword = search.toLowerCase();

      list = list.filter(
        (emp) =>
          emp.empName.firstName.toLowerCase().includes(keyword) ||
          emp.empName.lastName.toLowerCase().includes(keyword),
      );
    }

    if (selectedDepartments.length > 0) {
      list = list.filter((emp) => selectedDepartments.includes(emp.depId));
    }

    return list.sort((a, b) => b.empSalary - a.empSalary);
  }, [employees, search, selectedDepartments]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Bạn có chắc chắn muốn xóa nhân viên này không",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:9999/employees/${id}`);

      setEmployees(employees.filter((emp) => emp.id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  const getProjectInfo = (empId) => {
    const employeeWorks = workons.filter(
      (work) => Number(work.empId) === Number(empId),
    );

    if (employeeWorks.length === 0) {
      return "Chưa tham gia";
    }

    return employeeWorks
      .map((work) => {
        const project = projects.find(
          (p) => Number(p.id) === Number(work.proId),
        );

        return project
          ? `${project.proName} (${work.workHours}h)`
          : `Unknown Project (${work.workHours}h)`;
      })
      .join(", ");
  };

  return (
    <Container
   
    >
      <h1 style={{ textAlign: "center" }}>EMPLOYEEE MANAGEMENT SYSTEM</h1>
      <table className="table table-bordered table-striped text-center">
        <tbody>
          <tr>
            <td valign="top">
              <h3>Departments</h3>

              {departments.map((dep) => (
                <div key={dep.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedDepartments.includes(Number(dep.id))}
                      onChange={() => handleDepartment(Number(dep.id))}
                    />
                    {dep.depName}
                  </label>
                </div>
              ))}
            </td>

            <td valign="top">
              <input type="text" placeholder="Tìm kiếm nhân viên theo họ tên" />
              <button>Create Employee</button>

              <br />
              <br />

              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Full Name</th>
                    <th>Salary</th>
                    <th>Gender</th>
                    <th>Department</th>
                    <th>Dependents</th>
                    <th>Projects (Total Hours)</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {employeeList.map((emp) => (
                    <tr key={emp.id}>
                      <td>{emp.id}</td>
                      <td>
                        {emp.empName.lastName} {emp.empName.firstName}
                      </td>
                      <td>{emp.empSalary.toLocaleString()} VND</td>
                      <td>{emp.empGender}</td>
                      <td>{getDepartmentName(emp.depId)}</td>
                      <td>{emp.dependents.length} Người</td>
                      <td>{getProjectInfo(emp.id)}</td>
                      <td>
                        <button
                          onClick={() =>
                            navigate(`/employees/detail/${emp.id}`)
                          }
                        >
                          Detail
                        </button>
                        <button onClick={() => handleDelete(emp.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </Container>
  );
}

export default ListPage;
