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
  Tag,
  Checkbox,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SettingOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { usersService } from '../services/users.service';
import { permissionsService } from '../services/permissions.service';
import { classesService } from '../services/classes.service';

const { Option } = Select;

interface User {
  id: number;
  username: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

const roleLabels: Record<string, { label: string; color: string }> = {
  admin: { label: '管理员', color: 'red' },
  leader: { label: '领导', color: 'orange' },
  teacher: { label: '教师', color: 'blue' },
};

const Users: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | undefined>();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();

  // 权限配置相关状态
  const [permModalVisible, setPermModalVisible] = useState(false);
  const [permUser, setPermUser] = useState<User | null>(null);
  const [classes, setClasses] = useState<{ id: number; name: string }[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<number[]>([]);

  // 获取当前用户
  const userStr = sessionStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    loadData();
  }, [page, pageSize, keyword, roleFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await usersService.getAll({
        page,
        pageSize,
        keyword: keyword || undefined,
        role: roleFilter,
      });
      
      // 按角色排序：admin > leader > teacher
      const roleOrder = { admin: 0, leader: 1, teacher: 2 };
      const sortedData = (result.data || []).sort((a: User, b: User) => {
        const orderA = roleOrder[a.role] ?? 99;
        const orderB = roleOrder[b.role] ?? 99;
        return orderA - orderB;
      });
      
      setData(sortedData);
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
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: User) => {
    setEditingUser(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await usersService.delete(id);
      message.success('删除成功');
      loadData();
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) {
        await usersService.update(editingUser.id, values);
        message.success('更新成功');
      } else {
        await usersService.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadData();
    } catch (error: any) {
      message.error(error.message || '操作失败');
    }
  };

  // 权限配置相关函数
  const handleConfigPerm = async (user: User) => {
    if (user.role !== 'teacher') {
      message.info('只有教师角色需要配置班级权限');
      return;
    }
    setPermUser(user);
    // 加载班级列表
    const classList = await classesService.getAllSimple();
    setClasses(classList);
    // 加载该教师已有的权限
    const perms = await permissionsService.getTeacherPermissions(user.id);
    setSelectedClassIds(perms.map((p: any) => p.classId));
    setPermModalVisible(true);
  };

  const handleSavePerm = async () => {
    if (!permUser) return;
    try {
      await permissionsService.setTeacherPermissions(
        permUser.id,
        selectedClassIds,
        { canView: true, canEdit: false, canDelete: false },
      );
      message.success('权限配置成功');
      setPermModalVisible(false);
      setPermUser(null);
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

  const handleView = (user: User) => {
    navigate(`/dashboard/users/${user.id}`);
  };

  const columns = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      width: 120,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role: string) => {
        const info = roleLabels[role] || { label: role, color: 'default' };
        return <Tag color={info.color}>{info.label}</Tag>;
      },
    },
    {
      title: '电话',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 80,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'error'}>
          {isActive ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: User) => (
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
            <Popconfirm
              title="确定要删除此用户吗？"
              onConfirm={() => handleDelete(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Input.Search
          placeholder="搜索用户名或姓名"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onSearch={handleSearch}
          style={{ width: 250 }}
          enterButton
        />
        <Select
          placeholder="角色筛选"
          value={roleFilter}
          onChange={setRoleFilter}
          allowClear
          style={{ width: 120 }}
        >
          <Option value="admin">管理员</Option>
          <Option value="leader">领导</Option>
          <Option value="teacher">教师</Option>
        </Select>
        <Button type="primary" onClick={handleSearch}>
          搜索
        </Button>
        {isAdmin && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加用户
          </Button>
        )}
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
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
        title={editingUser ? '编辑用户' : '添加用户'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="确定"
        cancelText="取消"
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" disabled={!!editingUser} />
          </Form.Item>
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="请选择角色">
              <Option value="admin">管理员</Option>
              <Option value="leader">领导</Option>
              <Option value="teacher">教师</Option>
            </Select>
          </Form.Item>
          <Form.Item name="phone" label="电话">
            <Input placeholder="请输入电话" />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          {editingUser && (
            <Form.Item name="isActive" label="状态" valuePropName="checked">
              <Checkbox>启用</Checkbox>
            </Form.Item>
          )}
        </Form>
      </Modal>

      {/* 权限配置 Modal */}
      <Modal
        title={`配置权限 - ${permUser?.name || ''}`}
        open={permModalVisible}
        onOk={handleSavePerm}
        onCancel={() => {
          setPermModalVisible(false);
          setPermUser(null);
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

export default Users;
