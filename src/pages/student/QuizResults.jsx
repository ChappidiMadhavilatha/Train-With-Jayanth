import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Card,
  Typography,
  Space,
  Button,
  Spin,
  Result,
  Row,
  Col,
  Statistic,
  Divider,
  Tag,
  Timeline
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  TrophyOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';

import theme from '../../styles/theme.js';

const { Title, Text } = Typography;
const BRAND_COLOR = theme.colors.brand.DEFAULT;

export default function QuizResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);

  useEffect(() => {
    const fetchQuizAndAttempt = async () => {
      const quizRef = doc(db, 'quizzes', id);
      const quizSnap = await getDoc(quizRef);
      if (!quizSnap.exists()) {
        setLoading(false);
        return;
      }
      setQuiz(quizSnap.data());
      const submissionRef = doc(db, 'quiz_submissions', `${id}_${currentUser.uid}`);
      const submissionSnap = await getDoc(submissionRef);
      if (submissionSnap.exists()) {
        setAttempt(submissionSnap.data());
      }
      setLoading(false);
    };
    fetchQuizAndAttempt();
  }, [id, currentUser.uid]);

  const handleBack = () => {
    if (quiz && quiz.language) {
      navigate(`/student/quizzes/${quiz.language}`);
    } else {
      navigate('/student/quizzes');
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <Spin />;
  }

  if (!quiz || !attempt) {
    return (
      <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 20px' }}>
        <Result
          status="error"
          title="Quiz Results Not Found"
          subTitle="We couldn't find your quiz results. This might be because the quiz was not properly submitted."
          extra={[
            <Button type="primary" key="back" onClick={handleBack}>
              Back to Levels
            </Button>
          ]}
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', marginTop:'5px',padding: '0 20px' }}>
      <div style={{ display: 'flex', gap: 12,marginLeft:-200, justifyContent: 'flex-start' }}>
        <Button  icon={<ArrowLeftOutlined />} onClick={handleBack}
        type="primary"
        style={{ background: BRAND_COLOR, borderColor: BRAND_COLOR }}
        >
          Back to Levels
        </Button>
        <Button
          type="primary"
          onClick={() => navigate(`/student/take-quiz/${id}`)}
          style={{ background: BRAND_COLOR, borderColor: BRAND_COLOR }}
        >
          Retake Quiz
        </Button>
      </div>
      <Result
        icon={attempt.score >= (quiz.passingScore || 70) ? <TrophyOutlined style={{ color: theme.colors.status.success }} /> : <TrophyOutlined style={{ color: theme.colors.status.warning }} />}
        status={attempt.score >= (quiz.passingScore || 70) ? "success" : "warning"}
        title={`Quiz ${attempt.score >= (quiz.passingScore || 70) ? 'Completed Successfully!' : 'Completed'}`}
        subTitle={
          <div>
            <div style={{ fontSize: 18, marginBottom: 8 }}>
              You scored <strong style={{ color: attempt.score >= (quiz.passingScore || 70) ? theme.colors.status.success : theme.colors.status.warning }}>
                {attempt.score.toFixed(1)}%
              </strong>
            </div>
            <div style={{ fontSize: 14, color: theme.colors.text.secondary }}>
              {attempt.score >= (quiz.passingScore || 70)
                ? `🎉 Congratulations! You passed the quiz with flying colors!`
                : `Keep practicing! You need ${(quiz.passingScore || 70) - attempt.score.toFixed(1)}% more to pass.`
              }
            </div>
          </div>
        }
      >
        <div style={{ marginTop: 40 }}>
          <Row gutter={[32, 32]}>
            <Col span={8}>
              <Statistic
                title={<Text style={{ color: 'black', fontSize: '18px' }}>Correct Answers</Text>}
                value={attempt.correctAnswers}
                suffix={`/ ${attempt.totalQuestions}`}
                valueStyle={{ color: theme.colors.status.success }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title={<Text style={{ color: 'black', fontSize: '18px' }}>Time Taken</Text>}
                value={formatTime(attempt.timeTaken)}
                suffix="minutes"
              />
            </Col>
            <Col span={8}>
              <Statistic
                title={<Text style={{ color: 'black', fontSize: '18px' }}>Score</Text>}
                value={attempt.score.toFixed(1)}
                suffix="%"
                valueStyle={{ color: attempt.score >= (quiz.passingScore || 70) ? theme.colors.status.success : theme.colors.status.warning }}
              />
            </Col>
          </Row>
          <Divider />
          <div style={{ marginTop: 24 }}>
            <Title level={4}>Question Analysis</Title>
            <Timeline style={{ marginTop: 24 }}>
              {quiz.questions.map((question, index) => {
                const userAnswer = attempt.answers[index];
                const correctAnswer = question.correctAnswer || question.answer;
                const isCorrect = userAnswer === correctAnswer;
                return (
                  <Timeline.Item
                    key={index}
                    color={isCorrect ? 'green' : 'red'}
                    style={{ marginBottom: 32 }}
                  >
                    <Card
                      style={{
                        border: '1px solid',
                        borderColor: isCorrect ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
                        borderRadius: 8
                      }}
                    >
                      <Space direction="vertical" size="large" style={{ width: '100%' }}>
                        <div>
                          <Text strong style={{ fontSize: 16 }}>Question {index + 1}:</Text>
                          <div style={{ marginTop: 8 }}>{question.question}</div>
                        </div>
                        <div>
                          <Text strong>Your Answer:</Text>
                      <div
                        style={{
                          marginTop: 8,
                          padding: '8px 12px',
                          background: isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid',
                          borderColor: isCorrect ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
                          borderRadius: 4
                        }}
                      >
                            {question.options[userAnswer]}
                            {isCorrect ? (
                              <CheckCircleOutlined style={{ color: theme.colors.status.success, marginLeft: 8 }} />
                            ) : (
                              <CloseCircleOutlined style={{ color: theme.colors.status.error, marginLeft: 8 }} />
                            )}
                          </div>
                        </div>
                        {!isCorrect && (
                          <div>
                            <Text strong>Correct Answer:</Text>
                            <div
                              style={{
                                marginTop: 8,
                                padding: '8px 12px',
                                background: 'rgba(16, 185, 129, 0.1)',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                borderRadius: 4
                              }}
                            >
                              {question.options[correctAnswer]}
                              <CheckCircleOutlined style={{ color: theme.colors.status.success, marginLeft: 8 }} />
                            </div>
                          </div>
                        )}
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Tag color={isCorrect ? 'success' : 'error'}>
                            {isCorrect ? 'Correct' : 'Incorrect'}
                          </Tag>
                          <Tag color="blue">Question {index + 1}</Tag>
                        </div>
                      </Space>
                    </Card>
                  </Timeline.Item>
                );
              })}
            </Timeline>
          </div>
        </div>
      </Result>
    </div>
  );
}
