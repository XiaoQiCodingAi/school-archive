import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  DatePicker,
  Checkbox,
  Tag,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { teachersService } from '../services/teachers.service';
import { permissionsService } from '../services/permissions.service';
import { classesService } from '../services/classes.service';

const { Option } = Select;
const { TextArea } = Input;

interface Teacher {
  id: number;
  employeeNo: string;
  name: string;
  gender: string;
  birthDate: string;
  phone: string;
  email: string;
  department: string;
  position: string;
  status: string;
  joinDate: string;
  remarks: string;
  user: { id: number; username: string; name: string };
  createdAt: string;
}

const Teachers: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Teacher[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<string | undefined>();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [form] = Form.useForm();

  // 权限配置相关状态
  const [permModalVisible, setPermModalVisible] = useState(false);
  const [permTeacher, setPermTeacher] = useState<Teacher | null>(null);
  const [classes, setClasses] = useState<{ id: number; name: string }[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<number[]>([]);

  // 获取当前用户
  const userStr = sessionStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    loadData();
  }, [page, pageSize, keyword, status]);

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await teachersService.getAll({
        page,
        pageSize,
        keyword: keyword || undefined,
        status,
      });
      setData(result.data);
      setTotal(result.total);
    } catch (error: any) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
  };

  const handleAdd = () => {
    setEditingTeacher(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Teacher) => {
    setEditingTeacher(record);
    form.setFieldsValue({
      ...record,
      birthDate: record.birthDate ? new Date(record.birthDate) : undefined,
      joinDate: record.joinDate ? new Date(record.joinDate) : undefined,
    });
    setModalVisible(true);
  };

  const handleView = (record: Teacher) => {
    navigate(`/dashboard/teachers/${record.id}`);
  };

  const handleDelete = async (id: number) => {
    try {
      await teachersService.delete(id);
      message.success('删除成功');
      loadData();
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  // 权限配置相关函数
  const handleConfigPerm = async (teacher: Teacher) => {
    if (!teacher.user?.id) {
      message.error('该教师没有关联用户账号');
      return;
    }
    setPermTeacher(teacher);
    // 加载班级列表
    const classList = await classesService.getAllSimple();
    setClasses(classList);
    // 加载该教师已有的权限
    const perms = await permissionsService.getTeacherPermissions(teacher.user.id);
    setSelectedClassIds(perms.map((p: any) => p.classId));
    setPermModalVisible(true);
  };

  const handleSavePerm = async () => {
    if (!permTeacher?.user?.id) return;
    try {
      await permissionsService.setTeacherPermissions(
        permTeacher.user.id,
        selectedClassIds,
        { canView: true, canEdit: false, canDelete: false },
      );
      message.success('权限配置成功');
      setPermModalVisible(false);
      setPermTeacher(null);
    } catch (error: any) {
      message.error(error.message || '配置失败');
    }
  };

  const toggleClass = (classId: number) => {
    setSelectedClassIds(prev =>
      prev.includes(classId)
        ? prev.filter(id => id !== classId)
        : [...prev, classId]
    );
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const submitData = {
        ...values,
        birthDate: values.birthDate?.format('YYYY-MM-DD'),
        joinDate: values.joinDate?.format('YYYY-MM-DD'),
      };
      if (editingTeacher) {
        await teachersService.update(editingTeacher.id, submitData);
        message.success('更新成功');
      } else {
        await teachersService.create(submitData);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadData();
    } catch (error: any) {
      message.error(error.message || '操作失败');
    }
  };

  const columns = [
    {
      title: '工号',
      dataIndex: 'employeeNo',
      key: 'employeeNo',
      width: 120,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: any, record: Teacher) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            查看
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          {isAdmin && (
            <Button
              type="link"
              size="small"
              icon={<SettingOutlined />}
              onClick={() => handleConfigPerm(record)}
            >
              权限
            </Button>
          )}
          <Popconfirm
            title="确定要删除此教师吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Input.Search
          placeholder="搜索工号、姓名或电话"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onSearch={handleSearch}
          style={{ width: 250 }}
          enterButton
        />
        <Select
          placeholder="选择状态"
          value={status}
          onChange={setStatus}
          allowClear
          style={{ width: 120 }}
        >
          <Option value="active">在职</Option>
          <Option value="on_leave">休假</Option>
          <Option value="resigned">离职</Option>
        </Select>
        <Button type="primary" onClick={handleSearch}>
          搜索
        </Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加教师
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        scroll={{ x: 450 }}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
      />

      <Modal
        title={editingTeacher ? '编辑教师' : '添加教师'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="确定"
        cancelText="取消"
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="employeeNo"
            label="工号"
            rules={[{ required: true, message: '请输入工号' }]}
          >
            <Input placeholder="请输入工号" />
          </Form.Item>
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item name="gender" label="性别">
            <Select placeholder="请选择性别">
              <Option value="male">男</Option>
              <Option value="female">女</Option>
            </Select>
          </Form.Item>
          <Form.Item name="birthDate" label="出生日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="phone" label="联系电话">
            <Input placeholder="请输入联系电话" />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="department" label="部门">
            <Input placeholder="请输入部门" />
          </Form.Item>
          <Form.Item name="position" label="职位">
            <Input placeholder="请输入职位" />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="请选择状态">
              <Option value="active">在职</Option>
              <Option value="on_leave">休假</Option>
              <Option value="resigned">离职</Option>
            </Select>
          </Form.Item>
          <Form.Item name="joinDate" label="入职日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remarks" label="备注">
            <TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 权限配置 Modal */}
      <Modal
        title={`配置权限 - ${permTeacher?.name || ''}`}
        open={permModalVisible}
        onOk={handleSavePerm}
        onCancel={() => {
          setPermModalVisible(false);
          setPermTeacher(null);
        }}
        okText="保存"
        cancelText="取消"
        width={500}
      >
        <div style={{ marginBottom: 16 }}>
          <p style={{ color: '#8c8c8c', marginBottom: 12 }}>
            勾选该教师可以访问的班级：
          </p>
          <div style={{
            border: '1px solid #d9d9d9',
            borderRadius: 6,
            padding: 12,
            maxHeight: 400,
            overflowY: 'auto'
          }}>
            {classes.map(cls => {
              const isChecked = selectedClassIds.includes(cls.id);
              return (
                <div
                  key={cls.id}
                  style={{
                    padding: '8px 12px',
                    marginBottom: 4,
                    borderRadius: 4,
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                    backgroundColor: isChecked ? '#e6f7ff' : 'transparent',
                  }}
                  onClick={() => toggleClass(cls.id)}
                >
                  <Checkbox checked={isChecked}>
                    {cls.name}
                  </Checkbox>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 12, color: '#8c8c8c' }}>
            已选择 {selectedClassIds.length} 个班级
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Teachers;
