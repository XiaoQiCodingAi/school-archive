import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Button,
  Tag,
  Spin,
  message,
  Space,
  Popconfirm,
  Modal,
  Checkbox,
  Tabs,
} from 'antd';
import { ArrowLeftOutlined, SettingOutlined, KeyOutlined, FileOutlined, UserOutlined } from '@ant-design/icons';
import { usersService } from '../services/users.service';
import { permissionsService } from '../services/permissions.service';
import { classesService } from '../services/classes.service';
import { filesService } from '../services/files.service';
import type { FileItem } from '../services/files.service';
import FileUpload from '../components/FileUpload';

const roleLabels: Record<string, { label: string; color: string }> = {
  admin: { label: '管理员', color: 'red' },
  leader: { label: '领导', color: 'orange' },
  teacher: { label: '教师', color: 'blue' },
};

interface User {
  id: number;
  username: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const UserDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);

  // 权限配置弹窗
  const [permModalVisible, setPermModalVisible] = useState(false);
  const [classes, setClasses] = useState<{ id: number; name: string }[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<number[]>([]);

  // 获取当前用户
  const userStr = sessionStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await usersService.getOne(parseInt(id!));
      setUser(result);

      // 如果是教师，加载权限
      if (result.role === 'teacher') {
        try {
          const perms = await permissionsService.getTeacherPermissions(result.id);
          setPermissions(perms);
        } catch (error) {
          setPermissions([]);
        }
      }

      // 加载文件
      try {
        const fileList = await filesService.getFilesByEntity('teacher', result.id);
        setFiles(fileList);
      } catch (error) {
        setFiles([]);
      }
    } catch (error: any) {
      message.error('加载用户信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!user) return;
    try {
      await usersService.resetPassword(user.id);
      message.success(`已将 ${user.name} 的密码重置为 123456`);
    } catch (error: any) {
      message.error(error.message || '重置失败');
    }
  };

  const handleConfigPerm = async () => {
    if (!user) return;
    // 加载班级列表
    const classList = await classesService.getAllSimple();
    setClasses(classList);
    // 加载已有权限
    const perms = await permissionsService.getTeacherPermissions(user.id);
    setSelectedClassIds(perms.map((p: any) => p.classId));
    setPermModalVisible(true);
  };

  const handleSavePerm = async () => {
    if (!user) return;
    try {
      await permissionsService.setTeacherPermissions(
        user.id,
        selectedClassIds,
        { canView: true, canEdit: false, canDelete: false },
      );
      message.success('权限配置成功');
      setPermModalVisible(false);
      loadData();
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

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!user) {
    return <div>用户不存在</div>;
  }

  const tabItems = [
    {
      key: 'files',
      label: (
        <span>
          <FileOutlined />
          文件
        </span>
      ),
      children: (
        <FileUpload
          entityType="teacher"
          entityId={user.id}
          files={files}
          onRefresh={loadData}
        />
      ),
    },
    {
      key: 'info',
      label: (
        <span>
          <UserOutlined />
          信息
        </span>
      ),
      children: (
        <Card>
          <Descriptions column={{ xs: 1, sm: 2 }} size="small">
            <Descriptions.Item label="用户名">{user.username}</Descriptions.Item>
            <Descriptions.Item label="姓名">{user.name}</Descriptions.Item>
            <Descriptions.Item label="角色">
              <Tag color={roleLabels[user.role]?.color || 'default'}>
                {roleLabels[user.role]?.label || user.role}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={user.isActive ? 'success' : 'error'}>
                {user.isActive ? '启用' : '停用'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="电话">{user.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{user.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {new Date(user.createdAt).toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="更新时间">
              {new Date(user.updatedAt).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>

          {user.role === 'teacher' && permissions.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ marginBottom: 8, fontWeight: 500 }}>已授权班级：</div>
              <Space wrap>
                {permissions.map((p, index) => (
                  <Tag key={index} color="blue">{p.className}</Tag>
                ))}
              </Space>
            </div>
          )}
        </Card>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard/users')}>
          返回列表
        </Button>
        <Space>
          {user.role === 'teacher' && (
            <Button icon={<SettingOutlined />} onClick={handleConfigPerm}>
              配置权限
            </Button>
          )}
          {isAdmin && (
            <Popconfirm
              title={`确定重置 ${user.name} 的密码为 123456 吗？`}
              onConfirm={handleResetPassword}
              okText="确定"
              cancelText="取消"
            >
              <Button type="primary" icon={<KeyOutlined />}>
                重置密码
              </Button>
            </Popconfirm>
          )}
        </Space>
      </div>

      <Card title={`${user.name} (${roleLabels[user.role]?.label || user.role})`}>
        <Tabs defaultActiveKey="files" items={tabItems} />
      </Card>

      {/* 权限配置弹窗 */}
      <Modal
        title={`配置权限 - ${user.name}`}
        open={permModalVisible}
        onOk={handleSavePerm}
        onCancel={() => setPermModalVisible(false)}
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

export default UserDetail;
