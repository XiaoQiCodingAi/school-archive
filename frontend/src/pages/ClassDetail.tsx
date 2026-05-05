import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Button,
  Tabs,
  Tag,
  Spin,
  message,
  Space,
  Table,
  Avatar,
  Modal,
  Form,
  Input,
  Select,
} from 'antd';
import {
  ArrowLeftOutlined,
  EditOutlined,
  FileOutlined,
  TeamOutlined,
  UserOutlined,
  EyeOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { classesService } from '../services/classes.service';
import { studentsService } from '../services/students.service';
import { filesService } from '../services/files.service';
import type { FileItem } from '../services/files.service';
import FileUpload from '../components/FileUpload';

interface ClassData {
  id: number;
  name: string;
  grade: string;
  year: number;
  description: string;
  isActive: boolean;
  studentCount: number;
  createdAt: string;
  updatedAt: string;
}

interface Student {
  id: number;
  studentNo: string;
  name: string;
  gender: string;
  phone: string;
  parentPhone: string;
  isActive: boolean;
  class?: {
    id: number;
    name: string;
  };
}

const ClassDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [classData, setClassData] = useState<ClassData | null>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [addStudentVisible, setAddStudentVisible] = useState(false);
  const [addStudentLoading, setAddStudentLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (id) {
      loadClass();
      loadFiles();
      loadStudents();
    }
  }, [id]);

  const loadClass = async () => {
    try {
      setLoading(true);
      const result = await classesService.getById(parseInt(id!));
      setClassData(result);
    } catch (error: any) {
      message.error('加载班级信息失败');
    } finally {
      setLoading(false);
    }
  };

  const loadFiles = async () => {
    try {
      const result = await filesService.getFilesByEntity('class', parseInt(id!));
      setFiles(result);
    } catch (error) {
      console.error('加载文件失败');
    }
  };

  const loadStudents = async () => {
    try {
      setStudentsLoading(true);
      const result = await studentsService.getAll({ 
        classId: parseInt(id!),
        pageSize: 100 
      });
      setStudents(result.data || result);
    } catch (error) {
      console.error('加载学生失败');
    } finally {
      setStudentsLoading(false);
    }
  };

  const handleAddStudent = async (values: any) => {
    try {
      setAddStudentLoading(true);
      await studentsService.create({
        ...values,
        classId: parseInt(id!),
      });
      message.success('添加成功');
      setAddStudentVisible(false);
      form.resetFields();
      loadStudents();
      loadClass(); // 刷新班级信息（学生数量）
    } catch (error: any) {
      message.error(error.response?.data?.message || '添加失败');
    } finally {
      setAddStudentLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!classData) {
    return <div>班级不存在</div>;
  }

  const studentColumns = [
    {
      title: '学号',
      dataIndex: 'studentNo',
      key: 'studentNo',
      width: 100,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 100,
      render: (name: string) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          {name}
        </Space>
      ),
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 60,
      render: (gender: string) => (
        <Tag color={gender === 'male' ? 'blue' : 'pink'}>
          {gender === 'male' ? '男' : '女'}
        </Tag>
      ),
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
    },
    {
      title: '家长电话',
      dataIndex: 'parentPhone',
      key: 'parentPhone',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 80,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'error'}>
          {isActive ? '在读' : '离校'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: Student) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/dashboard/students/${record.id}`)}
        >
          查看
        </Button>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'students',
      label: (
        <span>
          <TeamOutlined />
          学生列表 ({students.length})
        </span>
      ),
      children: (
        <div>
          <div style={{ marginBottom: 16 }}>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => setAddStudentVisible(true)}
            >
              添加学生
            </Button>
          </div>
          <Table
            dataSource={students}
            columns={studentColumns}
            rowKey="id"
            loading={studentsLoading}
            pagination={{ pageSize: 10 }}
            size="small"
          />
        </div>
      ),
    },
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
          entityType="class"
          entityId={classData.id}
          files={files}
          onRefresh={loadFiles}
        />
      ),
    },
    {
      key: 'info',
      label: (
        <span>
          <TeamOutlined />
          信息
        </span>
      ),
      children: (
        <Card>
          <Descriptions column={{ xs: 1, sm: 2 }} size="small">
            <Descriptions.Item label="班级名称">{classData.name}</Descriptions.Item>
            <Descriptions.Item label="年级">{classData.grade || '-'}</Descriptions.Item>
            <Descriptions.Item label="年份">{classData.year || '-'}</Descriptions.Item>
            <Descriptions.Item label="学生人数">{classData.studentCount || 0} 人</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={classData.isActive ? 'success' : 'error'}>
                {classData.isActive ? '启用' : '停用'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="描述" span={2}>{classData.description || '-'}</Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {new Date(classData.createdAt).toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="更新时间">
              {new Date(classData.updatedAt).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard/classes')}>
            返回列表
          </Button>
        </Space>
        <Space>
          <Tag color={classData.isActive ? 'success' : 'error'}>
            {classData.isActive ? '启用' : '停用'}
          </Tag>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => {
              message.info('请在班级列表页面编辑');
            }}
          >
            编辑
          </Button>
        </Space>
      </div>

      <Card title={`${classData.name}${classData.grade ? ` (${classData.grade})` : ''}`}>
        <Tabs defaultActiveKey="students" items={tabItems} />
      </Card>

      <Modal
        title="添加学生"
        open={addStudentVisible}
        onCancel={() => {
          setAddStudentVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        confirmLoading={addStudentLoading}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddStudent}
        >
          <Form.Item
            name="studentNo"
            label="学号"
            rules={[{ required: true, message: '请输入学号' }]}
          >
            <Input placeholder="请输入学号" />
          </Form.Item>
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item
            name="gender"
            label="性别"
            rules={[{ required: true, message: '请选择性别' }]}
          >
            <Select placeholder="请选择性别">
              <Select.Option value="male">男</Select.Option>
              <Select.Option value="female">女</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="phone"
            label="联系电话"
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>
          <Form.Item
            name="parentPhone"
            label="家长电话"
          >
            <Input placeholder="请输入家长电话" />
          </Form.Item>
          <Form.Item
            name="address"
            label="家庭住址"
          >
            <Input.TextArea rows={2} placeholder="请输入家庭住址" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ClassDetail;
