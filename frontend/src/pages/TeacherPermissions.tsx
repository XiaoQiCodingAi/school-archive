import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Checkbox,
  message,
  Tag,
  Space,
  Card,
} from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import { permissionsService } from '../services/permissions.service';
import type { TeacherWithPermissions } from '../services/permissions.service';
import { classesService } from '../services/classes.service';

const TeacherPermissions: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [teachers, setTeachers] = useState<TeacherWithPermissions[]>([]);
  const [classes, setClasses] = useState<{ id: number; name: string }[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState<TeacherWithPermissions | null>(null);
  const [selectedClassIds, setSelectedClassIds] = useState<number[]>([]);

  useEffect(() => {
    loadData();
    loadClasses();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await permissionsService.getAllTeachers();
      setTeachers(result);
    } catch (error: any) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const loadClasses = async () => {
    try {
      const result = await classesService.getAllSimple();
      setClasses(result);
    } catch (error: any) {
      console.error('加载班级失败:', error);
    }
  };

  const handleConfig = (teacher: TeacherWithPermissions) => {
    setCurrentTeacher(teacher);
    setSelectedClassIds(teacher.permissions.map(p => p.classId));
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!currentTeacher) return;

    try {
      await permissionsService.setTeacherPermissions(
        currentTeacher.id,
        selectedClassIds,
        { canView: true, canEdit: false, canDelete: false },
      );
      message.success('配置成功');
      setModalVisible(false);
      setCurrentTeacher(null);
      setSelectedClassIds([]);
      loadData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '配置失败');
    }
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setCurrentTeacher(null);
    setSelectedClassIds([]);
  };

  const toggleClass = (classId: number) => {
    setSelectedClassIds(prev => 
      prev.includes(classId)
        ? prev.filter(id => id !== classId)
        : [...prev, classId]
    );
  };

  const columns = [
    {
      title: '教师姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      width: 120,
    },
    {
      title: '已授权班级',
      key: 'classes',
      render: (_: any, record: TeacherWithPermissions) => (
        <Space wrap>
          {record.permissions.length === 0 ? (
            <Tag>未配置</Tag>
          ) : (
            record.permissions.map((p, index) => (
              <Tag key={index} color="blue">{p.className}</Tag>
            ))
          )}
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: TeacherWithPermissions) => (
        <Button
          type="link"
          size="small"
          icon={<SettingOutlined />}
          onClick={() => handleConfig(record)}
        >
          配置权限
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Card title="教师权限配置" style={{ marginBottom: 16 }}>
        <p style={{ margin: 0, color: '#8c8c8c' }}>
          配置教师可以访问的班级范围。教师只能查看和管理被授权班级的学生信息。
        </p>
      </Card>

      <Table
        columns={columns}
        dataSource={teachers}
        rowKey="id"
        loading={loading}
        pagination={{
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />

      <Modal
        title={`配置权限 - ${currentTeacher?.name}`}
        open={modalVisible}
        onOk={handleSave}
        onCancel={handleModalClose}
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
                  onClick={() => {
                    console.log('点击班级:', cls.id, cls.name, '当前状态:', isChecked);
                    toggleClass(cls.id);
                  }}
                >
                  <Checkbox 
                    checked={isChecked}
                  >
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

export default TeacherPermissions;
