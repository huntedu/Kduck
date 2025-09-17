// src/app/profile/edit/page.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GradientRing } from '@/components/atoms/GradientRing';
import { ArrowLeft, Camera, Save, X } from 'lucide-react';
import Link from 'next/link';

// 로컬 모드용 목업 데이터
const mockUser = {
  userId: 12345,
  name: "크덕",
  email: "duck@example.com",
  profileImageUrl: "/placeholder.png",
  role: "USER",
  provider: "google",
  walletAddress: "0x1234...abcd",
  joinedAt: "2025-09-16T10:00:00Z",
  bio: "K-POP NFT 수집가입니다. 에스파, 뉴진스, 세븐틴을 좋아해요!",
  socialLinks: {
    twitter: "@kduck_nft",
    instagram: "kduck_collector",
  }
};

export default function ProfileEditPage() {
  const [formData, setFormData] = useState({
    name: mockUser.name,
    email: mockUser.email,
    bio: mockUser.bio,
    twitter: mockUser.socialLinks.twitter,
    instagram: mockUser.socialLinks.instagram,
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(mockUser.profileImageUrl);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    console.log('프로필 저장:', formData);
    setIsEditing(false);
    // 실제로는 API 호출
  };

  const handleCancel = () => {
    setFormData({
      name: mockUser.name,
      email: mockUser.email,
      bio: mockUser.bio,
      twitter: mockUser.socialLinks.twitter,
      instagram: mockUser.socialLinks.instagram,
    });
    setIsEditing(false);
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      {/* 헤더 */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-3xl font-bold">프로필 수정 페이지</h1>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <GradientRing>
              <div className="rounded-full bg-white p-[3px]">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={profileImage} alt={formData.name} />
                  <AvatarFallback>{formData.name?.[0] || "U"}</AvatarFallback>
                </Avatar>
              </div>
            </GradientRing>
            
            <div>
              <h2 className="text-2xl font-semibold">{formData.name}의 프로필</h2>
              <p className="text-gray-600">프로필 정보를 수정하세요</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button onClick={handleCancel} variant="outline">
                  <X className="h-4 w-4 mr-2" />
                  취소
                </Button>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" />
                  저장
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>
                수정하기
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 프로필 이미지 수정 */}
      <div className="mb-8 p-6 border rounded-2xl">
        <div className="flex items-center gap-6">
          <div className="relative">
            <GradientRing>
              <div className="rounded-full bg-white p-[3px]">
                <Avatar className="h-32 w-32">
                  <AvatarImage src={profileImage} alt={formData.name} />
                  <AvatarFallback>{formData.name?.[0] || "U"}</AvatarFallback>
                </Avatar>
              </div>
            </GradientRing>
            {isEditing && (
              <Button
                size="sm"
                className="absolute -bottom-2 -right-2 rounded-full h-8 w-8 p-0"
                variant="secondary"
              >
                <Camera className="h-4 w-4" />
              </Button>
            )}
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-2">프로필 사진</h3>
            <p className="text-sm text-gray-600 mb-4">
              JPG, PNG 파일만 업로드 가능합니다. (최대 5MB)
            </p>
            {isEditing && (
              <Button variant="outline" size="sm">
                이미지 업로드
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 기본 정보 */}
      <div className="mb-8 p-6 border rounded-2xl">
        <h3 className="text-lg font-semibold mb-6">기본 정보</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="name">이름</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              disabled={!isEditing}
              placeholder="이름을 입력하세요"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">이메일</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              disabled={!isEditing}
              placeholder="이메일을 입력하세요"
            />
          </div>
        </div>
        
        <div className="mt-6 space-y-2">
          <Label htmlFor="bio">소개</Label>
          <Textarea
            id="bio"
            value={formData.bio}
            onChange={(e) => handleInputChange('bio', e.target.value)}
            disabled={!isEditing}
            placeholder="자신을 소개해주세요"
            rows={4}
          />
        </div>
      </div>

      {/* 소셜 링크 */}
      <div className="mb-8 p-6 border rounded-2xl">
        <h3 className="text-lg font-semibold mb-6">소셜 링크</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="twitter">트위터</Label>
            <Input
              id="twitter"
              value={formData.twitter}
              onChange={(e) => handleInputChange('twitter', e.target.value)}
              disabled={!isEditing}
              placeholder="@username"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="instagram">인스타그램</Label>
            <Input
              id="instagram"
              value={formData.instagram}
              onChange={(e) => handleInputChange('instagram', e.target.value)}
              disabled={!isEditing}
              placeholder="username"
            />
          </div>
        </div>
      </div>

      {/* 계정 정보 (읽기 전용) */}
      <div className="mb-8 p-6 border rounded-2xl bg-gray-50">
        <h3 className="text-lg font-semibold mb-6">계정 정보</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>연동 계정</Label>
            <Input
              value={`${mockUser.provider} (${mockUser.email})`}
              disabled
              className="bg-white"
            />
          </div>
          
          <div className="space-y-2">
            <Label>지갑 주소</Label>
            <Input
              value={mockUser.walletAddress}
              disabled
              className="bg-white"
            />
          </div>
          
          <div className="space-y-2">
            <Label>가입일</Label>
            <Input
              value={new Date(mockUser.joinedAt).toLocaleDateString('ko-KR')}
              disabled
              className="bg-white"
            />
          </div>
          
          <div className="space-y-2">
            <Label>사용자 ID</Label>
            <Input
              value={mockUser.userId.toString()}
              disabled
              className="bg-white"
            />
          </div>
        </div>
      </div>

      {/* 위험 구역 */}
      <div className="p-6 border border-red-200 rounded-2xl bg-red-50">
        <h3 className="text-lg font-semibold mb-4 text-red-800">위험 구역</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
            <div>
              <h4 className="font-medium">계정 삭제</h4>
              <p className="text-sm text-gray-600">
                계정을 삭제하면 모든 데이터가 영구적으로 삭제됩니다.
              </p>
            </div>
            <Button variant="destructive" size="sm">
              계정 삭제
            </Button>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
            <div>
              <h4 className="font-medium">지갑 연결 해제</h4>
              <p className="text-sm text-gray-600">
                지갑 연결을 해제하면 NFT 거래가 불가능합니다.
              </p>
            </div>
            <Button variant="outline" size="sm">
              연결 해제
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}